import { useEffect, useState } from "react";
import { Check, Mail, X } from "lucide-react";
import { normalizePhone } from "./logic";

const spaces = ["a meeting room", "a day pass", "a private office"];

export default function LeadDemo() {
  const [form, setForm] = useState({ name: "Asha", phone: "98765 43210", space: spaces[0] });
  const [run, setRun] = useState(null);
  const [step, setStep] = useState(0);
  const phone = run && normalizePhone(run.phone);
  const last = !run ? 0 : phone ? 5 : 2;
  const running = !!run && step < last;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setStep(step + 1), 520);
    return () => clearTimeout(timer);
  }, [running, step]);

  const steps = [
    ["Enquiry received", run && `${run.name} wants ${run.space}`],
    ["Check the phone number", run && (phone || "Not a valid mobile number")],
    ["Save contact to the CRM", "Existing contacts are updated"],
    ["Create the lead", run && `Interested in ${run.space}`],
    ["Send a WhatsApp reply", phone && `To ${phone}`],
  ];
  const state = i => {
    if (!run) return "idle";
    if (!phone && i === 1 && step >= 2) return "failed";
    if (!phone && i > 1) return "skipped";
    return i < step ? "done" : i === step ? "active" : "idle";
  };
  const field = name => ({ name, value: form[name], onChange: e => setForm({ ...form, [name]: e.target.value }) });

  function submit(e) {
    e.preventDefault();
    setRun({ ...form, name: form.name.trim() });
    setStep(0);
  }

  return (
    <div className="lead">
      <form onSubmit={submit}>
        <h3>Website enquiry</h3>
        <label>Name<input {...field("name")} required maxLength={40} autoComplete="off" /></label>
        <label>Phone<input {...field("phone")} inputMode="tel" maxLength={20} autoComplete="off" /></label>
        <label>Looking for
          <select {...field("space")}>{spaces.map(s => <option key={s} value={s}>{s.replace(/^a /, "").replace(/^./, c => c.toUpperCase())}</option>)}</select>
        </label>
        <button className="key primary" disabled={running}>{running ? "Running" : "Send enquiry"}</button>
        <p className="hint">Try a wrong number to see it fail safely. Nothing you type leaves this page.</p>
      </form>

      <ol className="steps" aria-label="Automation steps">
        {steps.map(([title, detail], i) => (
          <li key={title} data-state={state(i)}>
            <span className="dot" aria-hidden="true">
              {state(i) === "done" && <Check size={13} strokeWidth={3} />}
              {state(i) === "failed" && <X size={13} strokeWidth={3} />}
            </span>
            <div><strong>{title}</strong>
              <small>{state(i) === "skipped" ? "Skipped" : (state(i) === "done" || state(i) === "failed") ? detail : "\u00a0"}</small>
            </div>
          </li>
        ))}
      </ol>

      <div className="result" aria-live="polite">
        {run && !running && phone && (
          <div className="chat">
            <p>Hi {run.name}, thanks for asking about {run.space}. When would you like to visit?</p>
            <span>WhatsApp to {phone}</span>
          </div>
        )}
        {run && !running && !phone && (
          <div className="alert">
            <Mail size={18} aria-hidden="true" />
            <div><strong>This lead needs a person</strong>
              <p>{run.name} left no valid mobile number. The team gets this email, so the enquiry isn’t lost.</p></div>
          </div>
        )}
        {(!run || running) && <p className="empty">{running ? "Working through the steps" : "The WhatsApp message shows up here."}</p>}
      </div>
    </div>
  );
}
