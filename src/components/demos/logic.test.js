import { budgetReducer, historyReducer, newHistory, normalizePhone } from "./logic";

test("phone numbers are normalized or refused", () => {
  for (const ok of ["98765 43210", "+91 98765-43210", "09876543210", "919876543210", "0091 9876543210"]) {
    expect(normalizePhone(ok)).toBe("+919876543210");
  }
  expect(normalizePhone("9198765432")).toBe("+919198765432");
  for (const bad of ["", "12345", "1234567890", "98765432101", "call me"]) expect(normalizePhone(bad)).toBeNull();
});

test("editing after undo drops the redo branch", () => {
  let s = newHistory("a");
  expect(historyReducer(s, { type: "undo" })).toBe(s);
  s = historyReducer(s, { type: "set", value: "b" });
  s = historyReducer(s, { type: "undo" });
  expect(s.present).toBe("a");
  expect(historyReducer(s, { type: "redo" }).present).toBe("b");
  s = historyReducer(s, { type: "set", value: "c" });
  expect(historyReducer(s, { type: "redo" }).present).toBe("c");
});

test("a budget cannot change without an approved request", () => {
  const start = { campaigns: [{ id: 1, name: "A", budget: 10, proposed: 20, status: "draft" }], log: [] };
  expect(budgetReducer(start, { type: "approve", id: 1 })).toBe(start);
  const pending = budgetReducer(start, { type: "request", id: 1 });
  expect(pending.campaigns[0].budget).toBe(10);
  const applied = budgetReducer(pending, { type: "approve", id: 1 });
  expect(applied.campaigns[0]).toMatchObject({ budget: 20, status: "applied" });
  expect(applied.log).toHaveLength(2);
  expect(budgetReducer(applied, { type: "approve", id: 1 })).toBe(applied);
});
