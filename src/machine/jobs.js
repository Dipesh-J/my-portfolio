// The rules behind each job. Every name, number and amount here is made up.
import { normalizePhone } from "../components/demos/logic";

export const spaces = ["a meeting room", "a day pass", "a private office"];
export const DAILY_LIMIT = 5000;
export const CURRENT_BUDGET = 2400;
export const rupees = n => `₹${n.toLocaleString("en-IN")}`;

const members = ["Blue Kite Studio", "Tamarind Labs", "Northline Foods", "Paper Boat Films", "Copper Tree", "Lantern Health", "Mango Street", "Quiet Harbour"];

/** One marble per invoice. Every 13th made-up member has no billing email. */
export function invoiceRun(count) {
  return Array.from({ length: count }, (_, i) => ({
    ok: i % 13 !== 7,
    member: members[i % members.length],
    amount: 6500 + ((i * 37) % 12) * 750,
  }));
}

export const jobs = {
  enquiry: {
    tab: "Enquiries", run: "Send the enquiry",
    stations: ["Check the number", "Save to the CRM", "No approval needed", "Send the WhatsApp"],
    start: { name: "Asha", phone: "98765 43210", space: spaces[0] },
    build(input) {
      const phone = normalizePhone(input.phone);
      return [{ ok: !!phone, phone, name: input.name.trim(), space: input.space }];
    },
  },
  budget: {
    tab: "Ad budget", run: "Request the change",
    stations: ["Check the limit", "Draft the change", "Wait for approval", "Update and log it"],
    start: { budget: 3100 },
    build: ({ budget }) => [{ ok: budget <= DAILY_LIMIT, budget, approval: budget !== CURRENT_BUDGET }],
  },
  invoices: {
    tab: "Invoices", run: "Run the month",
    stations: ["Check the details", "Create the invoice", "No approval needed", "Email the member"],
    start: { count: 48 },
    build: ({ count }) => invoiceRun(count),
  },
};
