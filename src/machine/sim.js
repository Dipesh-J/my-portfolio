import { Vec } from "./curve";
import { locate, NOTCHES } from "./track";

const TAU = Math.PI * 2;
const GRAVITY = 3000;
const DRAG = 0.95;
const NEXT = { feed: "tube", tube: "first", second: "wheel", third: "chimes", chimes: "last", last: "tube" };
const wrap = a => ((a % TAU) + TAU) % TAU;

/**
 * Marbles on rails. Each one only knows its rail and how far along it is, so nothing can
 * leave the track and the same run always ends the same way. Loose marbles exist only in the trays.
 */
export function createSim(track, { idle = 8, emit = () => {} } = {}) {
  const { segments, wheel, r, u } = track;
  const gap = r * 2.04;
  const marbles = [];
  const waiting = [];
  let id = 0;
  const sim = { marbles, waiting, wheelAngle: 0, gate: 1, scan: 0, scanOk: true, hits: track.bars.map(() => 0), step, push, decide, clear };

  const make = (seg, s, job) => {
    const m = { id: id++, seg, s, v: 160 * u, job, tone: job ? "job" : "idle", pos: new Vec(), blend: 0, size: 1 };
    marbles.push(m);
    return m;
  };
  // Start with the idle marbles already spread around the loop.
  const lane = ["first", "second", "third", "tube"];
  for (let i = 0; i < idle; i++) {
    const name = lane[i % lane.length];
    const m = make(name, segments[name].length * (0.12 + 0.36 * Math.floor(i / lane.length)), null);
    locate(segments[name], m.s, m.pos);
  }

  function push(job) { waiting.push(job); }
  /** The visitor's answer at the gate. */
  function decide(approved) {
    const m = marbles.find(x => x.held);
    if (!m) return;
    m.held = false;
    if (approved) { m.job.approved = true; emit("approved", m.job); }
    else { fall(m, null, 40 * u, -60 * u); m.tone = "idle"; emit("rejected", m.job); }
  }
  /** Forget every job. The idle marbles keep running. */
  function clear() {
    waiting.length = 0;
    for (let i = marbles.length; i--;) if (marbles[i].job) marbles.splice(i, 1);
  }

  function fall(m, tray, vx = 0, vy = 0) {
    Object.assign(m, { seg: "loose", tray, vx, vy });
  }
  const tail = name => marbles.reduce((low, m) => (m.seg === name && m.s < low ? m.s : low), Infinity);

  function step(dt) {
    if (waiting.length && tail("feed") > gap && tail("tube") > gap) make("feed", 0, waiting.shift());

    const queue = marbles.filter(m => m.seg === "first" || m.seg === "second").length;
    const spin = Math.min(4.6, 1.5 + queue * 0.16);
    sim.wheelAngle -= spin * dt;
    sim.scan = Math.max(0, sim.scan - dt * 2.4);
    sim.hits = sim.hits.map(h => Math.max(0, h - dt * 3.2));
    const holding = marbles.some(m => m.job?.approval && !m.job.approved && (m.seg === "wheel" || (m.seg === "third" && m.s <= segments.third.gate + 1)));
    sim.gate += ((holding ? 0 : 1) - sim.gate) * Math.min(1, dt * 9);

    for (const name of Object.keys(segments)) {
      const seg = segments[name];
      const line = marbles.filter(m => m.seg === name).sort((a, b) => b.s - a.s);
      const next = NEXT[name];
      let limit = next && next !== "wheel" ? seg.length + tail(next) - gap : Infinity;
      for (const m of line) {
        const slope = locate(seg, m.s, m.pos).slope;
        const looping = seg.loop && m.s > seg.loop.from && m.s < seg.loop.to;
        if (name === "tube") m.v = 900 * u;
        else if (name === "feed") m.v = 560 * u;
        else {
          m.v += (GRAVITY * u * slope * (looping ? 0.22 : 1) - DRAG * m.v) * dt;
          m.v = Math.min(900 * u, Math.max(looping ? 560 * u : 170 * u, m.v));
        }
        let to = m.s + m.v * dt;
        // Only let a few marbles past the loop at once, so a queue never hangs upside down.
        if (seg.loop && m.s <= seg.loop.from && to > seg.loop.from &&
          line.filter(o => o.s > seg.loop.from).length >= 6) to = Math.min(to, seg.loop.from);
        if (name === "third" && m.job?.approval && !m.job.approved && to >= seg.gate) {
          to = Math.min(to, seg.gate);
          if (!m.held) { m.held = true; emit("held", m.job, m); }
        }
        if (to > limit) { to = Math.max(m.s, limit); m.v = Math.min(m.v, 190 * u); }
        if (name === "chimes") seg.hits.forEach((h, i) => { if (m.s < h && to >= h) { sim.hits[i] = 1; emit("chime", m.job, i); } });
        m.s = Math.min(to, seg.length);
        limit = m.s - gap;
        locate(seg, m.s, m.pos);

        if (name === "last" && m.job && m.s >= seg.drop) { fall(m, "done", -m.v * 0.4, 40 * u); emit("sent", m.job); continue; }
        if (name === "reject" && m.s >= seg.length) { fall(m, "person", ((m.id * 37) % 11 - 5) * 26 * u, m.v * 0.5); emit("person", m.job); continue; }
        if (m.s < seg.length) continue;
        if (name === "first") {
          sim.scan = 1;
          sim.scanOk = !m.job || m.job.ok;
          m.seg = sim.scanOk ? "second" : "reject";
          m.s = 0;
          if (m.job) { if (!m.job.ok) m.tone = "person"; emit("checked", m.job); }
        } else if (next && next !== "wheel") { m.seg = next; m.s = 0; }
      }
    }

    // A marble waits above the wheel until an empty notch comes round.
    const front = marbles.find(m => m.seg === "second" && m.s >= segments.second.length - 0.5);
    if (front) {
      for (let k = 0; k < NOTCHES; k++) {
        const past = wrap(wheel.enter - (sim.wheelAngle + k * TAU / NOTCHES));
        if (past < spin * dt * 1.5 && !marbles.some(m => m.seg === "wheel" && m.notch === k)) {
          Object.assign(front, { seg: "wheel", notch: k, blend: 1, from: front.pos.clone() });
          break;
        }
      }
    }
    for (const m of marbles) {
      if (m.seg !== "wheel") continue;
      const angle = sim.wheelAngle + m.notch * TAU / NOTCHES;
      m.pos.set(wheel.x + Math.cos(angle) * wheel.r, wheel.y + Math.sin(angle) * wheel.r, wheel.z);
      m.blend = Math.max(0, m.blend - dt * 9);
      if (m.blend) m.pos.mix(m.pos, m.from, m.blend);
      if (wrap(wheel.enter - angle) >= wheel.enter - wheel.leave - 0.02 && wrap(wheel.enter - angle) < 5.5 && tail("third") > gap) {
        Object.assign(m, { seg: "third", s: 0, v: spin * wheel.r });
        if (m.job) emit("saved", m.job);
      }
    }
    loose(dt);
  }

  function loose(dt) {
    const free = marbles.filter(m => m.seg === "loose");
    for (const m of free) {
      if (m.still > 0.6) continue;
      m.vy += GRAVITY * 0.62 * u * dt;
      m.pos.x += m.vx * dt;
      m.pos.y += m.vy * dt;
      m.vx *= 1 - 0.8 * dt;
      if (m.tray) m.pos.z += (track.trays[m.tray].z - m.pos.z) * Math.min(1, dt * 8);
    }
    for (let pass = 0; pass < 5; pass++) {
      for (let i = 0; i < free.length; i++) {
        const a = free[i];
        const tray = track.trays[a.tray];
        if (!tray) continue;
        for (let j = i + 1; j < free.length; j++) {
          const b = free[j];
          if (b.tray !== a.tray) continue;
          const dx = b.pos.x - a.pos.x, dy = b.pos.y - a.pos.y;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= r * 2) continue;
          const nx = dx / d, ny = dy / d, push = (r * 2 - d) / 2;
          a.pos.x -= nx * push; a.pos.y -= ny * push;
          b.pos.x += nx * push; b.pos.y += ny * push;
          const hit = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (hit < 0) {
            const j2 = hit * 0.62;
            a.vx += nx * j2; a.vy += ny * j2; b.vx -= nx * j2; b.vy -= ny * j2;
            if (hit < -60 * u) a.still = b.still = 0;
          }
        }
        if (a.pos.x < tray.left + r) { a.pos.x = tray.left + r; a.vx = Math.abs(a.vx) * 0.3; }
        if (a.pos.x > tray.right - r) { a.pos.x = tray.right - r; a.vx = -Math.abs(a.vx) * 0.3; }
        if (a.pos.y > tray.floor - r) { a.pos.y = tray.floor - r; a.vy = Math.abs(a.vy) < 60 * u ? 0 : -a.vy * 0.28; a.vx *= 0.96; }
      }
    }
    for (const m of free) m.still = Math.hypot(m.vx, m.vy) < 34 * u ? (m.still || 0) + dt : 0;
    // Trays hold a limited pile. The oldest marbles shrink away to make room.
    for (const name of Object.keys(track.trays)) {
      const pile = free.filter(m => m.tray === name && !m.leaving);
      const room = name === "done" ? 22 : 7;
      pile.slice(0, Math.max(0, pile.length - room)).forEach(m => { m.leaving = true; });
    }
    for (let i = marbles.length; i--;) {
      const m = marbles[i];
      if (m.leaving) { m.size -= dt * 3; free.forEach(o => { o.still = 0; }); }
      if (m.size <= 0 || (m.seg === "loose" && !m.tray && m.pos.y > track.trays.done.floor + 300)) marbles.splice(i, 1);
    }
  }
  return sim;
}
