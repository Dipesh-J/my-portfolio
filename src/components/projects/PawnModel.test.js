/** @jest-environment node */
const { readFileSync } = require("fs");
const { join } = require("path");
require("../../../public/pawn/inference.js");

const bytes = readFileSync(join(__dirname, "../../../public/pawn/model.safetensors"));
const pawn = new global.PawnModel(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));

// Reference values from the original Pawn MLX model with its weights cast to float32.
test("the packaged weights score the initial board like Pawn", () => {
  const fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const { logits, winProbability } = pawn.predict(fen);
  expect(logits).toHaveLength(4096);
  expect(logits[12 * 64 + 28]).toBeCloseTo(14.272472, 3);
  expect(winProbability).toBeCloseTo(0.52475, 5);
});

test("the black side is mirrored and promotions use the queen policy slot", () => {
  const fen = "4k3/1P6/8/8/8/8/6p1/4K3 b - - 0 1";
  const legal = ["e8f7", "g2g1r", "g2g1b", "g2g1n", "g2g1q"];
  expect(pawn.score([fen], legal)).toBe("g2g1q");
  expect(pawn.score([fen], [])).toBeNull();
});
