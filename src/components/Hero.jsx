import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { CURRENT_BUDGET, DAILY_LIMIT, jobs, rupees, spaces } from "../machine/jobs";
import { setSound } from "../machine/sound";
import { Extra, later, Resume } from "./UI";
import "./hero.css";

const Machine = later(() => import("../machine/Machine"));
const BELOW = 90; // Room under the plan for the trays and their shadows.
const order = ["invoices", "enquiry", "budget"];
const PLAN = [700, 760];
// Where each label sits on the 700 x 760 plan of the machine.
const spots = [[556, 8, "right"], [262, 404], [606, 462, "right"], [214, 566]];
const none = { job: null, total: 0, sent: 0, person: 0, value: 0, step: -1, held: false, rejected: false, stuck: [], first: null };

const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const missing = names => names.length === 1 ? `${names[0]} has`
  : names.length === 2 ? `${names.join(" and ")} have` : `${names[0]}, ${names[1]} and ${names.length - 2} more have`;

function Outcome({ job, run, decide }) {
  const mine = run.job === job;
  const over = mine && run.total > 0 && run.sent + run.person + run.rejected === run.total;

  if (job === "invoices") {
    return (
      <div className="outcome">
        <dl className="tally">
          <div><dt>Sent</dt><dd>{mine ? run.sent : 0}</dd></div>
          <div data-tone="person"><dt>Need a person</dt><dd>{mine ? run.person : 0}</dd></div>
        </dl>
        <p>{!mine ? "A few are missing a billing email. Watch where they go."
          : run.stuck.length ? `${missing(run.stuck)} no billing email.`
          : run.value ? `${rupees(run.value)} invoiced so far.` : "On their way through the machine."}</p>
      </div>
    );
  }
  if (job === "enquiry") {
    const e = mine && run.first;
    if (over && run.sent) return <div className="outcome"><p className="chat">Hi {e.name}, thanks for asking about {e.space}. When would you like to visit?</p><p>WhatsApp to {e.phone}</p></div>;
    if (over) return <div className="outcome"><p className="alert"><strong>This one needs a person.</strong> {e.name} left no valid mobile number, so the team gets an email and the enquiry isn’t lost.</p></div>;
    return <div className="outcome"><p>{mine ? "On its way through the machine." : "Break the phone number to see it fail safely. Nothing you type leaves this page."}</p></div>;
  }
  const b = mine && run.first;
  return (
    <div className="outcome">
      {mine && run.held ? <Approval decide={decide} budget={b.budget} />
        : over ? <p className={run.person ? "alert" : "alert calm"}>
          {run.person ? <><strong>Over the limit.</strong> Anything above {rupees(DAILY_LIMIT)} a day goes to a person.</>
            : run.rejected ? <><strong>Rejected.</strong> The budget stays at {rupees(CURRENT_BUDGET)}, and the log says so.</>
            : <><strong>Applied and logged.</strong> {rupees(CURRENT_BUDGET)} to {rupees(b.budget)} a day.</>}
        </p>
        : <p>{mine ? "On its way to the approval gate." : `It’s ${rupees(CURRENT_BUDGET)} a day now. Nothing changes until you approve it at the gate.`}</p>}
    </div>
  );
}

function Approval({ decide, budget }) {
  return (
    <div className="approval" role="group" aria-label="Approve the budget change">
      <p>Change it to {rupees(budget)} a day?</p>
      <button className="key blue" onClick={() => decide(true)}>Approve</button>
      <button className="key" onClick={() => decide(false)}>Reject</button>
    </div>
  );
}

function Fields({ job, input, set }) {
  if (job === "invoices") return (
    <label className="slide"><span>Members to invoice <b>{input.count}</b></span>
      <input type="range" min="12" max="60" step="1" value={input.count} onChange={e => set({ count: +e.target.value })} style={{ "--fill": `${(input.count - 12) / 48 * 100}%` }} /></label>
  );
  if (job === "budget") return (
    <label className="slide"><span>New daily budget <b>{rupees(input.budget)}</b></span>
      <input type="range" min="500" max="6500" step="100" value={input.budget} aria-valuetext={rupees(input.budget)} onChange={e => set({ budget: +e.target.value })} style={{ "--fill": `${(input.budget - 500) / 60}%` }} /></label>
  );
  return (
    <div className="fields">
      <label>Name<input value={input.name} required maxLength={24} autoComplete="off" onChange={e => set({ name: e.target.value })} /></label>
      <label>Phone<input value={input.phone} required inputMode="tel" maxLength={20} autoComplete="off" onChange={e => set({ phone: e.target.value })} /></label>
      <label className="wide"><span className="sr">Looking for</span><select value={input.space} onChange={e => set({ space: e.target.value })}>
        {spaces.map(s => <option key={s} value={s}>{s.replace(/^a /, "").replace(/^./, c => c.toUpperCase())}</option>)}</select></label>
    </div>
  );
}

export default forwardRef(function Hero(_, ref) {
  const hero = useRef(null), space = useRef(null), panel = useRef(null), machine = useRef(null), tabs = useRef([]), touched = useRef(false), queued = useRef(null);
  const [job, setJob] = useState("invoices");
  const [inputs, setInputs] = useState(() => Object.fromEntries(order.map(k => [k, jobs[k].start])));
  const [run, setRun] = useState(none);
  const [frame, setFrame] = useState(null);
  const [ready, setReady] = useState(false);
  const [sound, toggleSound] = useState(false);

  // The machine is built to fit the empty space the layout leaves for it.
  useEffect(() => {
    let timer;
    function measure() {
      const a = hero.current.getBoundingClientRect(), b = space.current.getBoundingClientRect();
      const next = { box: { x: Math.round(b.left - a.left), y: Math.round(b.top - a.top), w: Math.round(b.width), h: Math.round(b.height) }, size: { width: Math.round(a.width), height: Math.round(b.bottom - a.top) + BELOW } };
      // Rebuilding loses the marbles in play, so small shifts in the text beside it don't count.
      setFrame(old => (old && old.size.width === next.size.width && Math.abs(old.box.h - next.box.h) + Math.abs(old.box.y - next.box.y) < 48 ? old : next));
    }
    // Let the text paint first, then load the 3D code.
    const first = document.fonts ? document.fonts.ready : Promise.resolve();
    let live = true;
    first.then(() => { if (live) measure(); });
    const watch = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(measure, 180); });
    watch.observe(hero.current);
    return () => { live = false; clearTimeout(timer); watch.disconnect(); };
  }, []);

  const start = useCallback((name, list) => {
    setRun({ ...none, job: name, total: list.length, first: list[0] });
    if (machine.current) machine.current.run(list);
    else queued.current = [name, list];
  }, []);

  const onEvent = useCallback((type, item) => {
    if (type === "ready") {
      setReady(true);
      if (queued.current) { const [name, list] = queued.current; queued.current = null; start(name, list); }
      // One short run on arrival shows what the machine does.
      else if (!touched.current) start("invoices", jobs.invoices.build({ count: 14 }));
      return;
    }
    if (!item) return;
    setRun(r => {
      switch (type) {
        case "checked": return { ...r, step: Math.max(r.step, 0) };
        case "saved": return { ...r, step: Math.max(r.step, 1) };
        case "held": return { ...r, step: 2, held: true };
        case "approved": return { ...r, held: false };
        case "rejected": return { ...r, held: false, rejected: true };
        case "sent": return { ...r, step: 3, sent: r.sent + 1, value: r.value + (item.amount || 0) };
        case "person": return { ...r, person: r.person + 1, stuck: item.member ? [...r.stuck, item.member] : r.stuck };
        default: return r;
      }
    });
  }, [start]);

  const decide = useCallback(yes => {
    machine.current?.decide(yes);
    tabs.current[order.indexOf("budget")]?.focus({ preventScroll: true });
  }, []);

  // On a phone the approval buttons sit below the machine, so bring them up when they're needed.
  useEffect(() => {
    if (run.held && window.innerWidth < 900) panel.current.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "end" });
  }, [run.held]);

  function choose(name) { touched.current = true; setJob(name); }
  useImperativeHandle(ref, () => ({
    show(name) {
      choose(name);
      (window.innerWidth < 900 ? space : hero).current.scrollIntoView({ behavior: still ? "auto" : "smooth" });
      tabs.current[order.indexOf(name)].focus({ preventScroll: true });
    },
  }));

  function keys(e) {
    const i = order.indexOf(job);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 2 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const to = (next + 3) % 3;
    choose(order[to]);
    tabs.current[to].focus();
  }
  function submit(e) {
    e.preventDefault();
    touched.current = true;
    start(job, jobs[job].build(inputs[job]));
    if (window.innerWidth < 900) space.current.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  }

  const recipe = jobs[job];
  const mine = run.job === job;
  const over = mine && run.total > 0 && run.sent + run.person + (run.rejected ? 1 : 0) === run.total;
  const live = !over || !mine ? "" : `${run.sent} finished, ${run.person} need a person.`;

  return (
    <section className="hero" ref={hero} id="top" aria-label="Introduction">
      <div className="hero-grid wrap">
        <div className="pitch">
          <h1>I turn slow manual work into software that runs itself.</h1>
          <p className="lead">I’m Dipesh Joshi, a full stack developer in Bangalore. I build internal tools, automation and AI workflows. This page runs on one, so give it a job.</p>
          <div className="hero-links">
            <Resume className="key ink" />
            <a className="key line" href="#contact">Contact me</a>
          </div>
        </div>

        <form className="console" ref={panel} onSubmit={submit}>
          <div className="tabs" role="tablist" aria-label="Choose a job" onKeyDown={keys}>
            {order.map((name, i) => (
              <button type="button" key={name} role="tab" id={`job-${name}`} aria-controls="job-panel" aria-selected={name === job}
                tabIndex={name === job ? 0 : -1} ref={el => { tabs.current[i] = el; }} onClick={() => choose(name)}>{jobs[name].tab}</button>
            ))}
          </div>
          <div className="job-panel" role="tabpanel" id="job-panel" aria-labelledby={`job-${job}`}>
            <div className="ask">
              <Fields job={job} input={inputs[job]} set={v => { touched.current = true; setInputs(all => ({ ...all, [job]: { ...all[job], ...v } })); }} />
              <button className="key blue run">{recipe.run}</button>
            </div>
            <Outcome job={job} run={run} decide={decide} />
          </div>
          <div className="console-foot">
            <span>Real rules, made-up data</span>
            <button type="button" className="sound" aria-pressed={sound} onClick={() => { setSound(!sound); toggleSound(!sound); }}>
              {sound ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}Sound {sound ? "on" : "off"}
            </button>
          </div>
          <p className="sr" role="status">{mine && run.held ? "The change is waiting for your approval." : live}</p>
        </form>

        <div className="space" ref={space}>
          <ol className="stations" aria-label="What the machine does with each job">
            {recipe.stations.map((name, i) => (
              <li key={i} data-side={spots[i][2]} data-on={mine && (run.step >= i || (i === 2 && run.held))} data-wait={(mine && i === 2 && run.held) || undefined}
                style={{ left: `${spots[i][0] / PLAN[0] * 100}%`, top: `${spots[i][1] / PLAN[1] * 100}%` }}>{name}</li>
            ))}
          </ol>
          <p className="bin">Done</p>
          <p className="bin person">Needs a person</p>
        </div>
      </div>
      {frame && <Extra><div className="machine-in" data-ready={ready}>
        <Machine {...frame} api={machine} onEvent={onEvent} still={still} />
      </div></Extra>}
    </section>
  );
});
