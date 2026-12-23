import { useEffect, useRef, useState } from "react";
import { BadgeCheck, CalendarClock, ChevronRight, FileText, Pause, Play, ReceiptIndianRupee, Users } from "lucide-react";
import { automations, dronaNumbers } from "../content";
import { Logo } from "./UI";
import OsTour from "./OsTour";
import WorkflowDemo from "./demos/WorkflowDemo";
import "./work.css";

const icons = { approve: BadgeCheck, form: FileText, crm: Users, schedule: CalendarClock, invoice: ReceiptIndianRupee };

/** The path a job takes, drawn with the tools it passes through. */
function Flow({ steps }) {
  return (
    <ol className="path">
      {steps.map(([mark, label], i) => {
        const Icon = icons[mark];
        return <li key={label}>{i > 0 && <ChevronRight size={16} aria-hidden="true" />}<span title={label}>{Icon ? <Icon size={24} aria-hidden="true" /> : <img src={`${process.env.PUBLIC_URL}/logos/${mark}`} alt="" />}<span className="sr">{label}</span></span></li>;
      })}
    </ol>
  );
}

/** Plays while it is on screen, unless the visitor paused it or prefers less motion. */
function Clip({ name, height, label, children }) {
  const video = useRef(null), paused = useRef(!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = video.current;
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting && !paused.current) el.play()?.catch(() => {}); else el.pause(); }, { threshold: 0.35 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  function toggle() { paused.current = playing; if (playing) video.current.pause(); else video.current.play()?.catch(() => {}); }
  return (
    <figure className="clip">
      <video ref={video} muted loop playsInline preload="none" width="1440" height={height} poster={`${process.env.PUBLIC_URL}/media/${name}.jpg`} src={`${process.env.PUBLIC_URL}/media/${name}.mp4`}
        aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onClick={toggle} />
      <button onClick={toggle} aria-label={playing ? "Pause the video" : "Play the video"}>{playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}</button>
      <figcaption>{children}</figcaption>
    </figure>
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
  if (total > 20) return <div className="marbles crowd" ref={box} data-seen={seen} aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} style={{ "--i": i }} />)}</div>;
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
        <h2 className="lead-line">I automate the work between teams.</h2>
        <ul className="autos">
          {automations.map(a => (
            <li key={a.job}>
              <Flow steps={a.flow} />
              <h3>{a.name}</h3>
              <p>{a.text}</p>
              <button className="key" onClick={() => onRun(a.job)}><i className="ball" aria-hidden="true" />{a.action}</button>
            </li>
          ))}
        </ul>
        <div className="veda-head os">
          <h2>One login, 12+ apps.</h2>
          <p>I architected awayHeroOS, the internal platform the team works in, from HR and OKRs to WhatsApp and seat maps.</p>
        </div>
        <OsTour />
      </div>

      <div className="drona">
        <div className="wrap">
          <div className="job-head">
            <Logo id="dronahq-white.svg" alt="DronaHQ" />
            <p>Software Development Engineer at DronaHQ<br />Jun 2023 to Jan 2026</p>
          </div>
          <div className="veda-head">
            <h2>Describe it. Get it built.</h2>
            <p>I scaled Veda AI across App Builder, self-hosted DronaHQ and DronaHQ Automation, and built its CrewAI agents.</p>
          </div>
          <Clip name="veda-ai" height="858" label="Veda AI builds an admin dashboard from a typed prompt, then adds a button when asked">Footage from DronaHQ</Clip>
          <div className="veda">
            <div>
              <h3>Any step can be undone.</h3>
              <p>I built Veda AI’s undo and redo. Remove a step to try it.</p>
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
