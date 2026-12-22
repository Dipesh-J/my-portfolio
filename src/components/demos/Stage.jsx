import { useRef, useState } from "react";
import BudgetDemo from "./BudgetDemo";
import LeadDemo from "./LeadDemo";
import WorkflowDemo from "./WorkflowDemo";
import "./stage.css";

const demos = [
  { name: "Ad budgets", Demo: BudgetDemo, tone: "away", note: "At away.center I built a service like this with TypeScript and the Google Ads API, including the approval step and the change log." },
  { name: "Lead follow-up", Demo: LeadDemo, tone: "away", note: "At away.center I automated this in n8n, from the website form to the CRM and WhatsApp." },
  { name: "Workflows", Demo: WorkflowDemo, tone: "drona", note: "At DronaHQ I worked on turning prompts into webhooks and schedules, and built multi-step undo and redo." },
];

export default function Stage() {
  const [active, setActive] = useState(0);
  const tabs = useRef([]);

  function keys(e) {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: demos.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + demos.length) % demos.length;
    setActive(i);
    tabs.current[i].focus();
  }

  return (
    <section className="stage" data-tone={demos[active].tone} id="work" aria-label="Working demos">
      <div className="tabs" role="tablist" aria-label="Choose a demo" onKeyDown={keys}>
        {demos.map(({ name }, i) => (
          <button key={name} role="tab" id={`tab-${i}`} aria-controls={`panel-${i}`} aria-selected={i === active}
            tabIndex={i === active ? 0 : -1} ref={el => { tabs.current[i] = el; }} onClick={() => setActive(i)}>{name}</button>
        ))}
      </div>
      {demos.map(({ name, Demo, note }, i) => (
        <div key={name} role="tabpanel" id={`panel-${i}`} aria-labelledby={`tab-${i}`} hidden={i !== active}>
          <div className="window"><Demo /></div>
          <p className="stage-note">{note} The data here is made up.</p>
        </div>
      ))}
    </section>
  );
}
