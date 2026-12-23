import { buildTrack } from "./track";
import { createSim } from "./sim";
import { CURRENT_BUDGET, DAILY_LIMIT, jobs } from "./jobs";

function run(list, { seconds = 60, box = { x: 700, y: 84, w: 690, h: 780 }, onHeld } = {}) {
  const track = buildTrack(box);
  const log = [];
  const sim = createSim(track, { emit: type => { log.push(type); } });
  list.forEach(sim.push);
  const total = type => log.filter(t => t === type).length;
  for (let t = 0; t < seconds * 120; t++) {
    sim.step(1 / 120);
    if (onHeld && sim.marbles.some(m => m.held)) onHeld(sim);
    if (total("sent") + total("person") + total("rejected") === list.length && !sim.waiting.length) return { sim, total, log, time: t / 120 };
  }
  return { sim, total, log, time: Infinity };
}

test("a good enquiry is sent and a bad number goes to a person", () => {
  const good = run(jobs.enquiry.build({ name: "Asha", phone: "98765 43210", space: "a day pass" }));
  expect(good.log.filter(t => t !== "chime")).toEqual(["checked", "saved", "sent"]);
  expect(good.time).toBeLessThan(14);
  const bad = run(jobs.enquiry.build({ name: "Asha", phone: "12345", space: "a day pass" }));
  expect(bad.log.filter(t => t !== "chime")).toEqual(["checked", "person"]);
});

test("a budget change waits at the gate until someone decides", () => {
  const ask = () => jobs.budget.build({ budget: 3100 });
  expect(run(ask(), { seconds: 20 }).time).toBe(Infinity);
  expect(run(ask(), { onHeld: sim => sim.decide(true) }).total("sent")).toBe(1);
  const no = run(ask(), { onHeld: sim => sim.decide(false) });
  expect(no.total("rejected")).toBe(1);
  expect(no.total("sent")).toBe(0);
  expect(jobs.budget.build({ budget: DAILY_LIMIT + 100 })[0].ok).toBe(false);
  expect(jobs.budget.build({ budget: CURRENT_BUDGET })[0].approval).toBe(false);
});

test.each([[{ x: 700, y: 84, w: 690, h: 780 }], [{ x: 16, y: 10, w: 358, h: 520 }]])("a full month of invoices is all accounted for", box => {
  const list = jobs.invoices.build({ count: 60 });
  const bad = list.filter(i => !i.ok).length;
  const { total, time } = run(list, { box });
  expect(bad).toBeGreaterThan(0);
  expect(total("sent")).toBe(60 - bad);
  expect(total("person")).toBe(bad);
  expect(time).toBeLessThan(40);
});

test("an invoice with no billing email waits for a person, then goes through once it is added", () => {
  const [item] = jobs.invoices.build({ member: "Quiet Harbour" });
  expect(jobs.invoices.build(jobs.invoices.start)[0].ok).toBe(true);
  const { sim, total } = run([item]);
  expect(total("person")).toBe(1);
  sim.release();
  sim.push({ ...item, ok: true });
  for (let t = 0; t < 20 * 120; t++) sim.step(1 / 120);
  expect(total("sent")).toBe(1);
  expect(sim.marbles.filter(m => m.tray === "person")).toHaveLength(0);
});
