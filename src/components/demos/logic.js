// Pure rules behind the three demos, kept apart from the UI so they can be tested.

/** Returns an Indian mobile number as +91XXXXXXXXXX, or null when it can't be one. */
export function normalizePhone(input) {
  const digits = input.replace(/\D/g, "").replace(/^(?:0091|91(?=\d{10}$)|0(?=\d{10}$))/, "");
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

export const newHistory = present => ({ past: [], present, future: [] });

export function historyReducer(state, action) {
  const { past, present, future } = state;
  switch (action.type) {
    case "set":
      return { past: [...past, present], present: action.value, future: [] };
    case "undo":
      return past.length ? { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] } : state;
    case "redo":
      return future.length ? { past: [...past, present], present: future[0], future: future.slice(1) } : state;
    default:
      return state;
  }
}

/** A budget only changes after someone approves a request, and every step is logged. */
export function budgetReducer(state, { type, id }) {
  const item = state.campaigns.find(c => c.id === id);
  const next = { request: ["draft", "pending"], approve: ["pending", "applied"], reject: ["pending", "draft"] }[type];
  if (!item || !next || item.status !== next[0]) return state;
  const text = { request: "requested", approve: "approved and applied", reject: "rejected" }[type];
  return {
    campaigns: state.campaigns.map(c => c.id !== id ? c : {
      ...c, status: next[1], budget: type === "approve" ? c.proposed : c.budget,
    }),
    log: [{ key: state.log.length, name: item.name, text, from: item.budget, to: item.proposed }, ...state.log],
  };
}
