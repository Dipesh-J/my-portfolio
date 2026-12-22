import { useReducer, useRef, useState } from "react";
import { CalendarClock, Database, Filter, Mail, MessageSquare, Redo2, Sheet, Undo2, Users, Webhook, X } from "lucide-react";
import { historyReducer, newHistory } from "./logic";
import "./workflow.css";

const icons = { hook: Webhook, time: CalendarClock, sheet: Sheet, mail: Mail, chat: MessageSquare, crm: Users, data: Database, rule: Filter };
const recipes = [
  {
    prompt: "When a deal closes in HubSpot, add it to our sales sheet and tell the team",
    steps: [["hook", "Deal closed in HubSpot", "Webhook"], ["rule", "Only deals above ₹50,000", "Condition"], ["sheet", "Add a row to Sales 2026", "Google Sheets"], ["chat", "Post in the sales channel", "Message"]],
  },
  {
    prompt: "Every Monday at 9, email finance the invoices that are still open",
    steps: [["time", "Every Monday at 9:00 am", "Schedule"], ["data", "Find unpaid invoices", "Supabase"], ["rule", "Skip if there are none", "Condition"], ["mail", "Email the list to finance", "Email"]],
  },
  {
    prompt: "When someone signs up, create a contact and welcome them",
    steps: [["hook", "New sign-up", "Webhook"], ["data", "Save the user", "Supabase"], ["crm", "Create a contact", "HubSpot"], ["mail", "Send the welcome email", "Email"]],
  },
];
const build = i => ({ recipe: i, steps: recipes[i].steps });

export default function WorkflowDemo() {
  const [history, send] = useReducer(historyReducer, build(0), newHistory);
  const [announce, setAnnounce] = useState("");
  const canvas = useRef(null);
  const { recipe, steps } = history.present;

  function set(value, message) { send({ type: "set", value }); setAnnounce(message); }
  function step(type) { send({ type }); setAnnounce(type === "undo" ? "Undone" : "Redone"); }
  function remove(gone) {
    set({ recipe, steps: steps.filter(s => s !== gone) }, `Removed ${gone[1]}`);
    // The pressed button disappears, so keep focus here for Cmd+Z.
    canvas.current.focus({ preventScroll: true });
  }
  function keys(e) {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
    e.preventDefault();
    step(e.shiftKey ? "redo" : "undo");
  }

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="flow" onKeyDown={keys}>
      <div className="prompts">
        <h3>Describe the workflow</h3>
        {recipes.map((r, i) => (
          <button key={r.prompt} aria-pressed={i === recipe} onClick={() => i !== recipe && set(build(i), "New workflow built")}>{r.prompt}</button>
        ))}
        <p className="hint">These three prompts are pre-written. The editing and history are real.</p>
      </div>
      <div className="canvas" ref={canvas} tabIndex={-1}>
        <div className="pane-head">
          <h3>Workflow</h3>
          <div className="history">
            <button className="icon" disabled={!history.past.length} onClick={() => step("undo")} aria-label="Undo"><Undo2 size={17} aria-hidden="true" /></button>
            <button className="icon" disabled={!history.future.length} onClick={() => step("redo")} aria-label="Redo"><Redo2 size={17} aria-hidden="true" /></button>
          </div>
        </div>
        <ol key={recipe} style={{ "--n": steps.length }}>
          <li className="roller" aria-hidden="true" key="roller" />
          {steps.map((s, i) => {
            const Icon = icons[s[0]];
            return (
              <li key={s[1]} style={{ "--i": i }}>
                <span className="node"><Icon size={18} aria-hidden="true" /></span>
                <div><strong>{s[1]}</strong><small>{s[2]}</small></div>
                {i > 0 && <button className="icon" aria-label={`Remove ${s[1]}`} onClick={() => remove(s)}><X size={16} aria-hidden="true" /></button>}
              </li>
            );
          })}
        </ol>
        <p className="hint" role="status">{announce || "Remove a step, then undo it."}</p>
      </div>
    </div>
  );
}
