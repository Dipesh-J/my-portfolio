// Float32 browser inference for d3xvn/pawn, checkpoint pawn-1m.
// Adapted from pawn/model.py and pawn/board.py at f694659. See LICENSE.txt.
globalThis.PawnModel = (() => {
  "use strict";

  const squares = 64;
  const channels = 96;
  const heads = 4;
  const depth = channels / heads;

  function loadWeights(buffer) {
    // The safetensors data here isn't aligned to a 4-byte boundary.
    const view = new DataView(buffer);
    const headerSize = Number(view.getBigUint64(0, true));
    const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, headerSize)));
    const tensors = {};
    for (const [name, entry] of Object.entries(meta)) {
      if (name === "__metadata__") continue;
      const [from, end] = entry.data_offsets;
      const offset = 8 + headerSize + from;
      const count = entry.shape.reduce((a, b) => a * b);
      const tensor = new Float32Array(count);
      if (entry.dtype === "F32" && end - from === count * 4) {
        for (let i = 0; i < count; i++) tensor[i] = view.getFloat32(offset + i * 4, true);
      } else if (entry.dtype === "BF16" && end - from === count * 2) {
        const bits = new Uint32Array(tensor.buffer);
        for (let i = 0; i < count; i++) bits[i] = view.getUint16(offset + i * 2, true) << 16;
      } else {
        throw new Error("Unrecognized Pawn tensor: " + name);
      }
      tensors[name] = tensor;
    }
    return tensors;
  }

  function encode(fen) {
    const [placement, color, rights, ep] = fen.split(" ");
    const flip = color === "b" ? 56 : 0;
    const pieces = new Uint8Array(squares);
    // FEN starts at a8. Pawn starts at a1, with friendly pieces at the bottom.
    const order = flip ? " pnbrqkPNBRQK" : " PNBRQKpnbrqk";
    let i = 0;
    for (const char of placement) {
      if (char === "/") continue;
      if (char >= "1" && char <= "8") i += Number(char);
      else pieces[(i++ ^ 56) ^ flip] = order.indexOf(char);
    }
    let castle = 0;
    const flags = flip ? "kqKQ" : "KQkq";
    for (let j = 0; j < 4; j++) {
      if (rights.includes(flags[j])) castle |= 1 << j;
    }
    return { pieces, castle, ep: ep === "-" ? 0 : ep.charCodeAt(0) - 96, flip };
  }

  function moveIndex(move, flip) {
    const square = i => ((move.charCodeAt(i) - 97) + 8 * (move.charCodeAt(i + 1) - 49)) ^ flip;
    return square(0) * squares + square(2);
  }

  // All matrix inner dimensions in pawn-1m are multiples of four.
  function dot(a, i, b, j, width) {
    let sum = 0;
    const end = i + width;
    for (; i < end; i += 4, j += 4) {
      sum += a[i] * b[j] + a[i+1] * b[j+1] + a[i+2] * b[j+2] + a[i+3] * b[j+3];
    }
    return sum;
  }

  // GELU with the Abramowitz & Stegun 7.1.26 approximation to erf.
  function gelu(x) {
    const t = 1 / (1 + 0.3275911 * Math.abs(x) * Math.SQRT1_2);
    const poly = ((((1.061405429*t - 1.453152027)*t + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t;
    const tail = poly * Math.exp(-0.5 * x * x);
    return x * (x < 0 ? tail : 2 - tail) * 0.5;
  }

  function linear(weights, name, x, width, activation) {
    const matrix = weights[name + ".weight"];
    const bias = weights[name + ".bias"];
    const result = new Float32Array((x.length / width) * (matrix.length / width));
    let k = 0;
    for (let row = 0; row < x.length; row += width) {
      for (let j = 0; j < matrix.length; j += width) {
        const value = dot(x, row, matrix, j, width) + (bias ? bias[j / width] : 0);
        result[k++] = activation ? activation(value) : value;
      }
    }
    return result;
  }

  // Pawn uses RMSNorm throughout except in the geometric bias branch,
  // where the two LayerNorm layers have both a scale and a bias.
  function normalize(weights, name, x) {
    const scale = weights[name + ".weight"];
    const bias = weights[name + ".bias"];
    const width = scale.length;
    const out = new Float32Array(x.length);
    for (let row = 0; row < x.length; row += width) {
      let mean = 0;
      if (bias) {
        for (let i = 0; i < width; i++) mean += x[row + i];
        mean /= width;
      }
      const variance = dot(x, row, x, row, width) / width - mean * mean;
      const norm = 1 / Math.sqrt(Math.max(0, variance) + 1e-5);
      for (let i = 0; i < width; i++) {
        out[row + i] = (x[row + i] - mean) * norm * scale[i] + (bias ? bias[i] : 0);
      }
    }
    return out;
  }

  function attentionBias(weights, prefix, x) {
    const pooled = new Float32Array(squares * 4);
    for (let i = 0; i < pooled.length; i++) {
      let total = 0;
      for (let j = 0; j < depth; j++) total += x[i * depth + j];
      pooled[i] = total / depth;
    }
    const compressed = linear(weights, prefix + "compress", pooled, pooled.length, gelu);
    const mix = linear(weights, prefix + "mix", normalize(weights, prefix + "norm1", compressed), 32, gelu);
    return linear(weights, "templates", normalize(weights, prefix + "norm2", mix), 16);
  }

  function attention(weights, prefix, x) {
    const qkv = linear(weights, prefix + "qkv", x, channels);
    const query = new Float32Array(x.length);
    const key = new Float32Array(x.length);
    for (let row = 0; row < x.length; row += channels) {
      query.set(qkv.subarray(3 * row, 3 * row + channels), row);
      key.set(qkv.subarray(3 * row + channels, 3 * row + 2 * channels), row);
    }
    const q = normalize(weights, prefix + "qn", query);
    const k = normalize(weights, prefix + "kn", key);
    const bias = attentionBias(weights, prefix + "gab.", x);
    const output = new Float32Array(x.length);
    const scores = new Float32Array(squares);
    for (let h = 0; h < heads; h++) {
      const start = h * depth;
      for (let i = 0; i < squares; i++) {
        const offset = i * channels + start;
        let max = -Infinity;
        for (let j = 0; j < squares; j++) {
          const similarity = dot(q, offset, k, j * channels + start, depth) / Math.sqrt(depth);
          scores[j] = similarity + bias[(h * squares + i) * squares + j];
          max = Math.max(max, scores[j]);
        }
        let sum = 0;
        for (let j = 0; j < squares; j++) {
          scores[j] = Math.exp(scores[j] - max);
          sum += scores[j];
        }
        for (let j = 0; j < squares; j++) {
          const factor = scores[j] / sum;
          const value = (j * 3 + 2) * channels + start;
          for (let d = 0; d < depth; d++) output[offset + d] += factor * qkv[value + d];
        }
      }
    }
    return linear(weights, prefix + "proj", output, channels);
  }

  function block(weights, prefix, x) {
    const attn = attention(weights, prefix, normalize(weights, prefix + "n1", x));
    for (let i = 0; i < x.length; i++) x[i] += attn[i];

    const up = linear(weights, prefix + "up", normalize(weights, prefix + "n2", x), channels);
    const hidden = 2 * channels;
    const gated = new Float32Array(squares * hidden);
    for (let i = 0; i < squares; i++) {
      for (let j = 0; j < hidden; j++) {
        const offset = 2 * i * hidden + j;
        const g = up[offset];
        gated[i * hidden + j] = g * up[offset + hidden] / (1 + Math.exp(-g));
      }
    }
    const down = linear(weights, prefix + "down", gated, hidden);
    for (let i = 0; i < x.length; i++) x[i] += down[i];
  }

  return class PawnModel {
    constructor(buffer) {
      this.weights = loadWeights(buffer);
    }

    predict(fen) {
      const weights = this.weights;
      const { pieces, castle, ep, flip } = encode(fen);
      const x = new Float32Array(squares * channels);
      for (let s = 0; s < squares; s++) {
        for (let c = 0; c < channels; c++) {
          x[s * channels + c] = weights["piece.weight"][pieces[s] * channels + c]
            + weights.square[s * channels + c] + weights["castle.weight"][castle * channels + c]
            + weights["ep.weight"][ep * channels + c];
        }
      }
      for (let layer = 0; layer < 8; layer++) block(weights, "blocks." + layer + ".", x);

      const normalized = normalize(weights, "norm", x);
      const pq = linear(weights, "pq", normalized, channels);
      const pk = linear(weights, "pk", normalized, channels);
      const logits = new Float32Array(squares * squares);
      for (let i = 0; i < squares; i++) {
        for (let j = 0; j < squares; j++) {
          logits[i * squares + j] = dot(pq, i * 32, pk, j * 32, 32) / Math.sqrt(32);
        }
      }
      const v1 = linear(weights, "v1", normalized, channels, gelu);
      const v2 = linear(weights, "v2", v1, v1.length, gelu);
      const v3 = linear(weights, "v3", v2, v2.length);
      return { logits, flip, winProbability: 1 / (1 + Math.exp(-v3[0])) };
    }

    score(fens, legal, repetitions = []) {
      if (!legal.length) return null;
      // Only the current position is a neural input. The optional repetition
      // filter uses the game engine's history when Pawn thinks it is winning.
      const { logits, flip, winProbability } = this.predict(fens[fens.length - 1]);
      const fresh = winProbability > 0.6 ? legal.filter(m => !repetitions.includes(m)) : legal;
      let best = null;
      let max = -Infinity;
      for (const move of fresh.length ? fresh : legal) {
        // Underpromotions share a policy slot with queen promotion.
        if (move.length > 4 && move[4] !== "q") continue;
        const value = logits[moveIndex(move, flip)];
        if (value > max) {
          best = move;
          max = value;
        }
      }
      return best || legal[0];
    }
  };
})();
