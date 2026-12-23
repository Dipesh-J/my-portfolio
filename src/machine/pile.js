/** Loose balls on the floor of a box. Position-based, so a deep pile settles instead of shaking. */
export function createPile({ width, height, count, min, max }) {
  const limit = count + 60;
  // A fixed sequence keeps the pile the same on every visit.
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const balls = [];
  let quiet = 0, pointer = null;

  function pour(n) {
    for (let i = 0; i < n && balls.length < limit; i++) {
      const r = min + (max - min) * random() ** 2;
      const x = r + random() * (width - 2 * r), y = -r - (i / n) * height * 0.9 - random() * 60;
      balls.push({ x, y, px: x, py: y, r });
    }
    quiet = 0;
  }

  function step(dt) {
    if (!dt) return;
    let fastest = 0;
    for (const b of balls) {
      const vx = (b.x - b.px) * 0.997, vy = (b.y - b.py) * 0.997;
      b.px = b.x; b.py = b.y;
      b.x += vx; b.y += vy + 2200 * dt * dt;
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j], reach = a.r + b.r;
          const dx = b.x - a.x, dy = b.y - a.y;
          if (Math.abs(dx) >= reach || Math.abs(dy) >= reach) continue;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= reach) continue;
          const wa = b.r ** 2 / (a.r ** 2 + b.r ** 2), gap = (reach - d) / d * 0.9;
          a.x -= dx * gap * wa; a.y -= dy * gap * wa;
          b.x += dx * gap * (1 - wa); b.y += dy * gap * (1 - wa);
        }
        if (pointer) {
          const dx = a.x - pointer.x, dy = a.y - pointer.y, d = Math.hypot(dx, dy) || 0.01, reach = a.r + pointer.r;
          if (d < reach) { const k = (reach - d) / d * 0.18; a.x += dx * k; a.y += dy * k; }
        }
        if (a.x < a.r) a.x = a.r;
        if (a.x > width - a.r) a.x = width - a.r;
        if (a.y > height - a.r) { a.y = height - a.r; a.px += (a.x - a.px) * 0.02; }
      }
    }
    for (const b of balls) fastest = Math.max(fastest, Math.abs(b.x - b.px) + Math.abs(b.y - b.py));
    quiet = fastest / dt < 14 ? quiet + dt : 0;
    if (pointer && (pointer.life -= dt) < 0) pointer = null;
  }

  pour(count);
  return {
    balls, limit, pour, step,
    push(x, y, hard) { pointer = { x, y, r: hard ? 120 : 54, life: 0.12 }; quiet = 0; },
    asleep: () => quiet > 0.8,
  };
}
