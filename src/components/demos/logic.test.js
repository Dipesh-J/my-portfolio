import { historyReducer, newHistory, normalizePhone } from "./logic";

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
