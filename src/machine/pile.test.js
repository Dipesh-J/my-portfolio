import { createPile } from "./pile";

test("the pile stays in its box, barely overlaps and goes to sleep", () => {
  const pile = createPile({ width: 900, height: 700, count: 40, min: 20, max: 48 });
  let steps = 0;
  while (!pile.asleep() && steps < 240 * 25) { pile.step(1 / 240); steps++; }
  expect(pile.asleep()).toBe(true);
  for (const a of pile.balls) {
    expect(a.x).toBeGreaterThanOrEqual(a.r - 1);
    expect(a.x).toBeLessThanOrEqual(900 - a.r + 1);
    expect(a.y).toBeLessThanOrEqual(700 - a.r + 1);
    for (const b of pile.balls) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.r + b.r) * 0.86);
  }
});
