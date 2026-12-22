import { distance, smooth, Vec } from "./curve";

// The machine is drawn on a 700 x 760 plan, then stretched to the space the page gives it.
// x and y are page pixels (y points down). z is the distance out from the wall.
export const PLAN = { w: 700, h: 760 };
export const NOTCHES = 10;
const deg = Math.PI / 180;

/** Samples a curve at even steps, with the "which way is up" vector the rails and marbles need. */
function segment(points, { straight = false, lift = true, ...extra } = {}) {
  const raw = straight ? points : smooth(points);
  const at = [0];
  for (let i = 1; i < raw.length; i++) at.push(at[i - 1] + distance(raw[i], raw[i - 1]));
  // Carry "up" along the curve so it turns over inside the loop and stays level elsewhere.
  const up = new Vec(0, -1, 0);
  const tangent = new Vec();
  const ups = raw.map((p, i) => {
    const ahead = raw[Math.min(i + 1, raw.length - 1)], behind = raw[Math.max(i - 1, 0)];
    tangent.set(ahead.x - behind.x, ahead.y - behind.y, ahead.z - behind.z).unit();
    up.add(tangent, -up.dot(tangent)).unit();
    const inLoop = extra.loop && at[i] > extra.loop.from && at[i] < extra.loop.to;
    if (lift && !inLoop) up.mix(up, new Vec(0, -1, 0).add(tangent, tangent.y).unit(), 0.12).unit();
    return up.clone();
  });
  return { points: raw, at, ups, length: at[at.length - 1], ...extra };
}

export function locate(seg, s, out) {
  const { at, points } = seg;
  let lo = 0, hi = at.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (at[mid] <= s) lo = mid; else hi = mid; }
  const t = Math.min(1, Math.max(0, (s - at[lo]) / (at[hi] - at[lo] || 1)));
  out.mix(points[lo], points[hi], t);
  out.slope = (points[hi].y - points[lo].y) / (at[hi] - at[lo] || 1);
  return out;
}

const nearest = (seg, x, y) => {
  let best = 0, d = Infinity;
  seg.points.forEach((p, i) => { const e = (p.x - x) ** 2 + (p.y - y) ** 2; if (e < d) { d = e; best = i; } });
  return seg.at[best];
};

/** Where the visitor's eye rests: high above the page, so the shelves and rails show their depth. */
export const homeEye = ({ x, y, w }) => ({ x: x + w * 0.1, y: y - w * 0.28, z: Math.max(900, 1500 * Math.min(1, w / PLAN.w * 1.1)) });

export function buildTrack({ x, y, w, h }) {
  const u = w / PLAN.w, v = h / PLAN.h;
  const r = Math.max(7.5, 13 * u);
  // Positions stretch with the page. Offsets (dx, dy) and depth keep their proportions.
  // Things nearer the eye look further out, so pull the plan in to land where the page expects it.
  const eye = homeEye({ x, y, w }), near = 1 - 60 * u / eye.z;
  const P = (px, py, z = 60, dx = 0, dy = 0) => new Vec(
    eye.x + (x + px * u - eye.x) * near + dx * u, eye.y + (y + py * v - eye.y) * near + dy * u, z * u);

  const tubeTop = P(24, 40, 60, 0, 40);
  const tube = segment([
    P(24, 716, 60), P(24, 700, 60), P(24, 500, 60), P(24, 250, 60), tubeTop,
    P(24, 40, 60, 9, 12), P(24, 40, 60, 32, -4), P(24, 40, 60, 62, -3),
  ], { lift: false });

  const first = segment([P(24, 40, 60, 62, -3), P(200, 52), P(380, 60), P(566, 82)]);

  const R = 78 * u;
  const loopAt = P(330, 304, 62);
  const loop = [];
  for (let a = 0; a <= 360; a += 15) {
    loop.push(new Vec(loopAt.x - Math.sin(a * deg) * R, loopAt.y - R + Math.cos(a * deg) * R, loopAt.z + (28 - a / 360 * 52) * u));
  }
  const wheel = { x: P(150, 424).x, y: P(150, 424).y, z: 60 * u, r: 84 * u, enter: -78 * deg, leave: -288 * deg };
  const wheelIn = new Vec(wheel.x + Math.cos(wheel.enter) * (wheel.r + r * 1.2), wheel.y + Math.sin(wheel.enter) * (wheel.r + r * 1.2), wheel.z);
  const wheelOut = new Vec(wheel.x + Math.cos(wheel.leave) * wheel.r, wheel.y + Math.sin(wheel.leave) * wheel.r, wheel.z);

  const toWheel = [
    P(566, 82), P(600, 88, 62), P(600, 88, 78, 26, 8), P(600, 88, 104, 34, 16), P(600, 88, 130, 22, 26), P(600, 88, 140, -14, 36),
    P(512, 158, 130), P(462, 226, 116), new Vec(loopAt.x + 78 * u, loopAt.y - 16 * u, 100 * u),
    ...loop,
    new Vec(loopAt.x - 46 * u, loopAt.y + 4 * u, 42 * u),
    new Vec((loopAt.x - 46 * u + wheelIn.x) / 2, (loopAt.y + 4 * u + wheelIn.y) / 2 - 4 * u, 52 * u),
    wheelIn,
  ];
  // A throwaway pass finds where the loop starts, so the real one can keep the rails inside it.
  const probe = segment(toWheel);
  const from = nearest(probe, loopAt.x, loopAt.y) > probe.length * 0.72
    ? nearest(probe, loopAt.x, loopAt.y) - 2 * Math.PI * R : nearest(probe, loopAt.x, loopAt.y);
  const second = segment(toWheel, { loop: { from: from - 6 * u, to: from + 2 * Math.PI * R + 6 * u } });

  const third = segment([
    wheelOut, P(244, 524), P(340, 531), P(470, 540), P(566, 550, 62), P(566, 550, 80, 24, 7), P(566, 550, 104, 32, 12),
    P(566, 550, 126, 20, 17), P(566, 550, 130, -14, 22), P(524, 588, 118),
  ]);
  third.gate = nearest(third, P(384, 534).x, P(384, 534).y);

  // Five chime bars. The marble hops from one to the next.
  const bars = [472, 412, 352, 292, 232].map((bx, i) => P(bx, 610 + i * 14, 106 - i * 10));
  const hops = [];
  const start = P(524, 588, 118);
  [start, ...bars].forEach((a, i, all) => {
    const b = all[i + 1];
    if (!b) return;
    const lift = i ? 24 * u : 5 * u;
    for (let k = 0; k < 14; k++) {
      const t = k / 14;
      hops.push(new Vec(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - 4 * lift * t * (1 - t), a.z + (b.z - a.z) * t));
    }
  });
  hops.push(bars[4]);
  const chimes = segment(hops, { straight: true });
  chimes.hits = bars.map(b => nearest(chimes, b.x, b.y));

  const last = segment([bars[4], P(204, 676, 64, 0, -8), P(180, 684, 60), P(100, 700, 60), P(24, 716, 60)]);
  last.drop = nearest(last, P(180, 684).x, P(180, 684).y);

  const reject = segment([
    P(566, 82), P(566, 82, 56, 20, 14), P(620, 118, 40), P(664, 176, 40), P(666, 260, 40), P(666, 480, 40), P(666, 640, 40),
  ], { lift: false });

  const feed = segment([P(-70, 706, 60), P(-30, 710, 60), P(24, 716, 60)]);

  const box = (cx, half, top) => ({ left: P(cx - half, 0).x, right: P(cx + half, 0).x, floor: P(0, 760).y + 24 * u, top: P(0, 760).y - top * u, z: 60 * u });
  const trays = { done: box(184, 116, 34), person: { ...box(652, 48, 34), z: 40 * u } };

  return {
    u, r, eye, wheel, bars, trays, tubeTop,
    scanner: P(566, 82), gateAt: P(384, 534), loopAt, loopR: R,
    segments: { feed, tube, first, second, third, chimes, last, reject },
  };
}
