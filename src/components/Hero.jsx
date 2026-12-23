import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Check, Volume2, VolumeX, X } from "lucide-react";
import { CURRENT_BUDGET, DAILY_LIMIT, jobs, members, MONTH, rupees, spaces } from "../machine/jobs";
import { setSound } from "../machine/sound";
import { Extra, later, Resume } from "./UI";
import "./hero.css";

const Machine = later(() => import("../machine/Machine"));
const BELOW = 90; // Room under the plan for the trays and their shadows.
const order = ["invoices", "enquiry", "budget"];
const PLAN = [700, 760];
// Where each label sits on the 700 x 760 plan of the machine.
const spots = [[556, 8, "right"], [262, 404], [606, 462, "right"], [214, 578]];
const none = { job: null, total: 0, sent: 0, person: 0, step: -1, held: false, rejected: false, stuck: [], first: null };
const finished = r => r.total > 0 && r.sent + r.person + (r.rejected ? 1 : 0) === r.total;

const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** The paperwork for one job. Each line fills in as the marble passes that step. */
function paper(job, item, step, run) {
  const bad = step >= 0 && !item.ok;
  if (job === "invoices") return { title: item.member, stamp: "Sent", rows: [
    ["Billing email", step >= 0 && (bad ? "Missing" : "Found"), bad],
    // The button to add the email takes this line when it is missing.
    ...(bad && run.person ? [] : [["Amount", !bad && step >= 1 && rupees(item.amount)]]),
  ] };
  if (job === "enquiry") return { title: item.name || "Name", stamp: "Sent", rows: [
    ["Mobile", step >= 0 && (bad ? "Not valid" : item.phone), bad],
    bad ? ["Team", "Emailed"] : ["CRM", step >= 1 && "Saved"],
  ] };
  return { title: `${rupees(CURRENT_BUDGET)} → ${rupees(item.budget)}`, stamp: "Applied", rows: [
    [`Under ${rupees(DAILY_LIMIT)}`, step >= 0 && (bad ? "No" : "Yes"), bad],
    ["Approval", !bad && (run.rejected ? "Rejected" : step >= 2 ? "Approved" : run.held && "Waiting"), run.rejected],
  ] };
}

function Outcome({ job, run, input, mend }) {
  const mine = run.job === job;
  if (mine && run.total > 1) return (
    <div className="outcome">
      <p className="count"><b>{run.sent}</b> of {run.total} sent</p>
      <div className="bar" aria-hidden="true"><i style={{ width: `${run.sent / run.total * 100}%` }} /><i style={{ width: `${run.person / run.total * 100}%` }} /></div>
      {run.stuck.length > 0 ? <div className="stuck"><span>{run.stuck.length} missing an email</span>
        {finished(run) && <button type="button" className="key ink pop" onClick={mend}>Add {run.stuck.length === 1 ? "it" : "them"}</button>}</div>
        : finished(run) && <p className="all pop"><Check size={18} aria-hidden="true" />All sent</p>}
    </div>
  );
  const item = mine ? run.first : jobs[job].build(input)[0];
  const { title, rows, stamp } = paper(job, item, mine ? run.step : -1, run);
  return (
    <div className="outcome">
      <div className="paper" data-sent={mine && run.sent === 1}>
        <strong>{title}</strong>
        <dl>{rows.map(([k, v, bad]) => <div key={k}><dt>{k}</dt><dd data-bad={!!bad} key={String(v)}>{v || <i className="blank"><span className="sr">Not yet</span></i>}</dd></div>)}</dl>
        {mine && run.sent === 1 && <span className="stamp">{stamp}</span>}
        {job === "invoices" && mine && run.person === 1 && <button type="button" className="key ink pop" onClick={mend}>Add the email</button>}
      </div>
    </div>
  );
}

function Fields({ job, input, set }) {
  if (job === "invoices") return (
    <div className="fields"><label className="wide">Member<select value={input.member} onChange={e => set({ member: e.target.value })}>
      {members.map(m => <option key={m}>{m}</option>)}</select></label></div>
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
  const hero = useRef(null), space = useRef(null), panel = useRef(null), machine = useRef(null), tabs = useRef([]), touched = useRef(false), queued = useRef(null), first = useRef(0);
  const [job, setJob] = useState("invoices");
  const [inputs, setInputs] = useState(() => Object.fromEntries(order.map(k => [k, jobs[k].start])));
  const [run, setRun] = useState(none);
  const [frame, setFrame] = useState(null);
  const [ready, setReady] = useState(false);
  const [sound, toggleSound] = useState(false);
  const [learned, setLearned] = useState(false); // One invoice has gone through, so offer the whole month.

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
      // If nobody has pressed anything yet, send one through.
      else if (!still) first.current = setTimeout(() => { if (!touched.current) start("invoices", jobs.invoices.build(jobs.invoices.start)); }, 1400);
      return;
    }
    if (!item) return;
    setRun(r => {
      switch (type) {
        case "checked": return { ...r, step: Math.max(r.step, 0) };
        case "saved": return { ...r, step: Math.max(r.step, 1) };
        case "held": return { ...r, held: true };
        case "approved": return { ...r, step: 2, held: false };
        case "rejected": return { ...r, held: false, rejected: true };
        case "sent": return { ...r, step: 3, sent: r.sent + 1 };
        case "person": return { ...r, person: r.person + 1, stuck: item.member ? [...r.stuck, item] : r.stuck };
        default: return r;
      }
    });
  }, [start]);

  const decide = useCallback(yes => {
    machine.current?.decide(yes);
    tabs.current[order.indexOf("budget")]?.focus({ preventScroll: true });
  }, []);

  /** The missing emails are added, so those invoices go round again. */
  function mend() {
    const list = run.stuck.map(i => ({ ...i, ok: true }));
    setRun(r => ({ ...r, person: 0, stuck: [], ...(r.total === 1 && { step: -1, first: list[0] }) }));
    machine.current?.mend(list);
    tabs.current[0].focus({ preventScroll: true });
  }

  useEffect(() => () => clearTimeout(first.current), []);
  useEffect(() => { machine.current?.gate(job === "budget"); }, [job, ready, frame]);
  useEffect(() => { if (run.job === "invoices" && finished(run)) setLearned(true); }, [run]);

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
    start(job, jobs[job].build(e.nativeEvent.submitter?.name === "month" ? { count: MONTH } : inputs[job]));
    if (window.innerWidth < 900) space.current.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  }

  const recipe = jobs[job];
  const mine = run.job === job;
  const over = mine && finished(run);
  const steps = recipe.stations.map((name, i) => ({ name, i })).filter(s => s.name);
  const now = mine && run.total === 1 && !over && !(run.step === 0 && !run.first.ok) ? steps.find(s => s.i > run.step)?.i : -1;
  const live = !over || !mine ? "" : `${run.sent} finished, ${run.person} need a person.`;

  return (
    <section className="hero" ref={hero} id="top" aria-label="Introduction">
      <div className="hero-grid wrap">
        <div className="pitch">
          <h1>I turn slow manual work into software that runs itself.</h1>
          <p className="lead">I’m Dipesh Joshi, a full stack developer in Bangalore. I build internal tools, automation and AI workflows.</p>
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
              <div className="go">
                <button className={`key ${job === "invoices" && learned ? "" : "blue"}`}>{job === "invoices" && learned ? "Raise one" : recipe.run}</button>
                {job === "invoices" && learned && <button className="key blue pop" name="month">Raise all {MONTH}</button>}
              </div>
            </div>
            <Outcome job={job} run={run} input={inputs[job]} mend={mend} />
          </div>
          <div className="console-foot">
            <span>Sample data</span>
            <button type="button" className="sound" aria-pressed={sound} onClick={() => { setSound(!sound); toggleSound(!sound); }}>
              {sound ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}Sound {sound ? "on" : "off"}
            </button>
          </div>
          <p className="sr" role="status">{mine && run.held ? "The change is waiting for your approval." : live}</p>
        </form>

        <div className="space" ref={space}>
          <ol className="stations" aria-label="What the machine does with each job">
            {steps.map(({ name, i }, n) => {
              const done = mine && run.step >= i, bad = done && i === 0 && run.total === 1 && !run.first.ok;
              return (
                <li key={i} data-side={spots[i][2]} data-now={i === now} data-done={done} data-bad={bad}
                  style={{ left: `${spots[i][0] / PLAN[0] * 100}%`, top: `${spots[i][1] / PLAN[1] * 100}%` }}>
                  <b>{bad ? <X size={15} aria-label="Failed" /> : done ? <Check size={15} aria-label="Done" /> : n + 1}</b>
                  {mine && i === 2 && run.held
                    ? <span className="ask-gate" role="group" aria-label={`Change the budget to ${rupees(run.first.budget)} a day?`}>
                      <button type="button" className="key blue" onClick={() => decide(true)}>Approve</button>
                      <button type="button" className="key" onClick={() => decide(false)}>Reject</button></span>
                    : name}
                </li>
              );
            })}
          </ol>
          <p className="bin">Done{mine && run.sent > 0 && <b key={run.sent}>{run.sent}</b>}</p>
          <p className="bin person">Needs a person{mine && run.person > 0 && <b key={run.person}>{run.person}</b>}</p>
        </div>
      </div>
      {frame && <Extra><div className="machine-in" data-ready={ready}>
        <Machine {...frame} api={machine} onEvent={onEvent} still={still} />
      </div></Extra>}
    </section>
  );
});
