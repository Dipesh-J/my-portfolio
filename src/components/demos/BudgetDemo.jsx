import { useReducer, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { budgetReducer } from "./logic";

const rupees = n => `₹${n.toLocaleString("en-IN")}`;
const start = {
  campaigns: [
    { id: "meeting", name: "Meeting rooms", budget: 2400, proposed: 3100, status: "pending", cost: 182, reason: "It brings in the most leads, but the budget runs out by 4 pm.", leads: [6, 7, 7, 9, 8, 11, 10, 12, 11, 13, 13, 14, 13, 15] },
    { id: "daypass", name: "Day passes", budget: 1800, proposed: 1350, status: "draft", cost: 415, reason: "Each lead now costs twice as much as it did two weeks ago.", leads: [9, 9, 8, 8, 7, 7, 6, 6, 5, 6, 5, 4, 5, 4] },
    { id: "brand", name: "Brand search", budget: 900, proposed: 1100, status: "draft", cost: 96, reason: "People who search by name convert well, and some searches show no ad.", leads: [5, 5, 6, 5, 7, 6, 7, 7, 8, 7, 8, 8, 9, 9] },
    { id: "offices", name: "Private offices", budget: 3200, proposed: 2900, status: "draft", cost: 640, reason: "Weekend clicks rarely turn into visits, so this trims Saturday and Sunday.", leads: [4, 5, 4, 5, 4, 2, 2, 5, 4, 5, 4, 5, 2, 1] },
  ],
  log: [{ key: "seed", name: "Meeting rooms", text: "requested", from: 2400, to: 3100 }],
};
const labels = { draft: "Suggested", pending: "Needs approval", applied: "Applied" };

function Leads({ values }) {
  const max = Math.max(...values);
  return (
    <svg className="leads" viewBox="0 0 280 84" role="img" aria-label={`Leads per day over 14 days, from ${values[0]} to ${values[13]}`}>
      {values.map((v, i) => {
        const h = (v / max) * 80;
        return <rect key={i} x={i * 20 + 2} y={84 - h} width="16" height={h} rx="3" />;
      })}
    </svg>
  );
}

export default function BudgetDemo() {
  const [state, send] = useReducer(budgetReducer, start);
  const [id, setId] = useState("meeting");
  const item = state.campaigns.find(c => c.id === id);
  const total = state.campaigns.reduce((sum, c) => sum + c.budget, 0);

  return (
    <div className="budget">
      <div className="budget-list">
        <div className="pane-head"><h3>Campaigns</h3><span className="num">{rupees(total)} a day</span></div>
        <ul>
          {state.campaigns.map(c => (
            <li key={c.id}>
              <button className="row" aria-pressed={c.id === id} onClick={() => setId(c.id)}>
                <span className="row-name">{c.name}</span>
                <span className="status" data-status={c.status}>{labels[c.status]}</span>
                <span className="num">{rupees(c.budget)}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="log">
          <h3>Change history</h3>
          <ol aria-live="polite">
            {state.log.slice(0, 4).map(e => (
              <li key={e.key}><span>{e.name}</span> {e.text}, <span className="num">{rupees(e.from)} to {rupees(e.to)}</span></li>
            ))}
          </ol>
        </div>
      </div>

      <div className="budget-detail">
        <div className="pane-head"><h3>{item.name}</h3><span className="num">{rupees(item.cost)} per lead</span></div>
        <Leads key={id} values={item.leads} />
        <p className="axis"><span>Leads per day</span><span>Last 14 days</span></p>
        <p className="change num">
          {item.status === "applied"
            ? <strong>{rupees(item.budget)} a day</strong>
            : <><span>{rupees(item.budget)}</span><ArrowRight size={22} aria-label="to" role="img" /><strong>{rupees(item.proposed)}</strong></>}
        </p>
        <p className="reason">{item.reason}</p>
        <div className="actions">
          {item.status === "draft" && <button className="key primary" onClick={() => send({ type: "request", id })}>Request approval</button>}
          {item.status === "pending" && <>
            <button className="key primary" onClick={() => send({ type: "approve", id })}>Approve change</button>
            <button className="key" onClick={() => send({ type: "reject", id })}>Reject</button>
          </>}
          {item.status === "applied" && <p className="done"><Check size={17} aria-hidden="true" />Approved and applied</p>}
        </div>
      </div>
    </div>
  );
}
