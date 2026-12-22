import { useEffect, useRef, useState } from "react";
import { automations, dronaNumbers } from "../content";
import { Logo } from "./UI";
import WorkflowDemo from "./demos/WorkflowDemo";
import "./work.css";

const apps = ["HR", "Goals", "WhatsApp inbox", "AI proposals"];
const roles = { Everyone: ["Goals"], "People team": ["HR", "Goals"], Sales: ["Goals", "WhatsApp inbox", "AI proposals"], Admin: apps };

function AccessDemo() {
  const [role, setRole] = useState("Sales");
  return (
    <div className="access">
      <div className="roles" role="group" aria-label="Choose a role">
        {Object.keys(roles).map(r => <button key={r} aria-pressed={r === role} onClick={() => setRole(r)}>{r}</button>)}
      </div>
      <ul aria-live="polite">
        {apps.map(app => {
          const open = roles[role].includes(app);
          return <li key={app} data-open={open}><i aria-hidden="true" />{app}<span className="sr">{open ? ", open" : ", locked"}</span></li>;
        })}
      </ul>
      <p className="note">Four of the apps. The roles are made up to show the idea.</p>
    </div>
  );
}

/** Marbles as a chart: the ones that rolled away are the work people no longer do. */
function Marbles({ total, gone }) {
  const box = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); watch.disconnect(); } }, { threshold: 1 });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  if (!gone) return <div className="marbles race" ref={box} data-seen={seen} aria-hidden="true"><i /><i /></div>;
  return (
    <div className="marbles" ref={box} data-seen={seen} data-many={total > 10} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => <i key={i} data-gone={i >= total - gone} style={{ "--i": total - i }} />)}
    </div>
  );
}

export default function Work({ onRun }) {
  return (
    <section id="work" aria-label="Experience">
      <div className="wrap away">
        <div className="job-head">
          <Logo id="away.svg" alt="away.center" />
          <p>Full Stack Developer at away.center<br />Mar 2026 to now</p>
        </div>
        <div className="os">
          <div>
            <h2>One login for everything the team runs on.</h2>
            <p>I architected awayHeroOS, the internal platform at away.center. It has more than 12 apps behind one set of access rules. Pick a role and see what opens.</p>
          </div>
          <AccessDemo />
        </div>
        <ul className="autos">
          {automations.map(a => (
            <li key={a.job}>
              <h3>{a.name}</h3>
              <p>{a.text}</p>
              <button className="key" onClick={() => onRun(a.job)}><i className="ball" aria-hidden="true" />{a.action}</button>
            </li>
          ))}
        </ul>
      </div>

      <div className="drona">
        <div className="wrap">
          <div className="job-head">
            <strong className="wordmark">DronaHQ</strong>
            <p>Software Development Engineer at DronaHQ<br />Jun 2023 to Jan 2026</p>
          </div>
          <div className="veda">
            <div>
              <h2>Describe the automation. Get the automation.</h2>
              <p>I owned the Veda AI integration across three products, so people could build apps and automations in plain language. I also added undo and redo that could step back through many changes, and built more than 70 internal tools and proofs of concept for CleverTap.</p>
            </div>
            <WorkflowDemo />
          </div>
          <ul className="numbers">
            {dronaNumbers.map(n => (
              <li key={n.value}><Marbles {...n} /><p><strong>{n.value}</strong> {n.text}</p></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="wrap first-job">
        <div className="job-head">
          <Logo id="fst.png" alt="FunctionUp" />
          <p>Backend Developer Trainee at FunctionUp<br />Sep 2022 to May 2023</p>
        </div>
        <p>Where I started. I built Node.js, Express and MongoDB APIs for sign-in, e-commerce pricing and file storage on AWS S3.</p>
      </div>
    </section>
  );
}
