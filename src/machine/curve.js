// The few vector operations the track needs. Kept free of three.js so the machine can be tested
// and can still run as a flat drawing when WebGL is missing.
export class Vec {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  clone() { return new Vec(this.x, this.y, this.z); }
  add(v, k = 1) { return this.set(this.x + v.x * k, this.y + v.y * k, this.z + v.z * k); }
  mix(a, b, t) { return this.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t); }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
  unit() { const d = Math.sqrt(this.dot(this)) || 1; return this.set(this.x / d, this.y / d, this.z / d); }
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** A smooth centripetal Catmull-Rom curve through every point, sampled about every `gap` pixels. */
export function smooth(points, gap = 4) {
  const ends = (a, b) => a.clone().add(a).add(b, -1);
  const p = [ends(points[0], points[1]), ...points, ends(points[points.length - 1], points[points.length - 2])];
  const out = [];
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, d] = p.slice(i - 1, i + 3);
    const t0 = 0, t1 = Math.sqrt(distance(a, b)) || 0.01, t2 = t1 + (Math.sqrt(distance(b, c)) || 0.01), t3 = t2 + (Math.sqrt(distance(c, d)) || 0.01);
    const n = Math.max(1, Math.ceil(distance(b, c) / gap));
    for (let k = 0; k < n; k++) {
      const t = t1 + (t2 - t1) * k / n;
      const mix = (u, v, x, y) => new Vec().mix(u, v, (t - x) / (y - x));
      const q1 = mix(a, b, t0, t1), q2 = mix(b, c, t1, t2), q3 = mix(c, d, t2, t3);
      out.push(mix(mix(q1, q2, t0, t2), mix(q2, q3, t1, t3), t1, t2));
    }
  }
  out.push(points[points.length - 1].clone());
  return out;
}
