import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChartNoAxesColumn, Check, LayoutGrid, MessageCircle, MousePointer2, Pause, Play, Target, Users } from "lucide-react";
import "./os.css";

// Everything here is drawn for this page. The names, numbers and floor plan are invented, and no real screen is copied.
const at = (d, more) => ({ "--d": `${d}s`, ...more });
const Cursor = props => <MousePointer2 className="os-cursor" size={26} fill="#17140c" color="#fff" strokeWidth={1.5} {...props} />;

function Chat() {
  return (
    <div className="os-chat">
      <ul className="os-people">
        {[["A", "Asha", "6 seats from Monday?"], ["K", "Kabir", "Thank you!"], ["T", "Tara", "Sent the invoice"], ["D", "Dev", "See you at 4"]].map(([i, name, last], n) => (
          <li key={name} data-on={n === 0}><b>{i}</b><span><strong>{name}</strong>{last}</span></li>
        ))}
      </ul>
      <div className="os-thread">
        <p className="in" style={at(.3)}>Hi, do you have 6 seats from Monday?</p>
        <p className="typing" style={at(1)}><i /><i /><i /></p>
        <p className="out" style={at(2)}>We do. Want to see them tomorrow at 11?</p>
        <p className="in" style={at(3.1)}>Yes please</p>
        <p className="note" style={at(3.9)}><Check size={16} />Tour booked for 11:00</p>
      </div>
    </div>
  );
}

const rooms = [["Cedar", [[0, 2, "Design review"], [5, 2, "Interviews"]]], ["Maple", [[1, 1, "Standup"], [4, 3, "Workshop"]]], ["Birch", [[0, 1, "1:1"], [6, 1, "Demo"]]], ["Teak", [[3, 2, "Planning"]]]];
function Bookings() {
  return (
    <div className="os-day">
      <div className="os-hours">{[9, 10, 11, 12, 1, 2, 3].map(h => <span key={h}>{h}:00</span>)}</div>
      {rooms.map(([room, slots], r) => (
        <div className="os-room" key={room}>
          <strong>{room}</strong>
          <div>
            {slots.map(([start, long, name], n) => <span className="os-slot" key={name} data-short={long === 1} style={at(.15 + r * .12 + n * .1, { "--s": start, "--l": long })}>{name}</span>)}
            {room === "Birch" && <span className="os-slot new" data-short style={{ "--s": 2, "--l": 1 }}>Tour<Cursor /></span>}
          </div>
        </div>
      ))}
    </div>
  );
}

// 8 tables of 6. "x" is taken, "." is free, "n" is where the new team sits.
const tables = ["xxxxxx", "xx.xxx", "xxx.x.", "nnnnnn", "x.xxxx", "xxxxxx", ".xx.xx", "xxxx.x"];
function Seats() {
  return (
    <div className="os-floor">
      {tables.map((t, i) => (
        <div className="os-table" key={i}>
          {[...t].map((s, n) => <i key={n} data-seat={s} style={at(s === "n" ? 1.9 + n * .22 : .1 + i * .07 + n * .03)} />)}
        </div>
      ))}
      <p className="note" style={at(3.7)}><Check size={16} />Asha’s team, 6 seats</p>
    </div>
  );
}

function Today() {
  return (
    <div className="os-today">
      <dl>{[["People in", "41"], ["Tours", "4"], ["Rooms booked", "8"]].map(([k, v], i) => <div key={k} style={at(.2 + i * .15)}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="os-bars">
        {[["Mon", 62], ["Tue", 78], ["Wed", 91], ["Thu", 84], ["Fri", 55]].map(([d, v], i) => <div key={d}><i style={at(.7 + i * .14, { "--v": `${v}%` })} data-top={v === 91} /><span>{d}</span></div>)}
      </div>
    </div>
  );
}

function People() {
  return (
    <div className="os-leave">
      <div className="os-ask">
        <b>M</b>
        <p><strong>Meera</strong>Two days off, Thursday and Friday</p>
        <span className="os-approve"><span>Approve</span><span><Check size={17} />Approved</span><Cursor /></span>
      </div>
      <div className="os-week">
        <span />{["Mon", "Tue", "Wed", "Thu", "Fri"].map(d => <span key={d}>{d}</span>)}
        {["Meera", "Rohan", "Tara", "Dev"].map((name, r) => [
          <strong key={name}>{name}</strong>,
          ...[0, 1, 2, 3, 4].map(d => <i key={name + d} data-off={r === 0 && d > 2} style={at(.2 + r * .08 + d * .04)} />),
        ])}
      </div>
    </div>
  );
}

function Goals() {
  return (
    <ul className="os-goals">
      {[["Reply to every enquiry within an hour", 58, 82, "Alerts for missed messages"], ["Fill the second floor", 40, 64, "Tours booked from WhatsApp"], ["Close the month in one day", 75, 100, "Invoices raised on schedule"]].map(([goal, from, to, step], i) => (
        <li key={goal} style={at(.3 + i * .9)}>
          <strong>{goal}</strong>
          <span className="os-track"><i style={{ "--from": from / 100, "--to": to / 100 }} /></span>
          <p><span className="os-tick"><Check size={14} strokeWidth={3} /></span>{step}</p>
        </li>
      ))}
    </ul>
  );
}

const apps = [
  ["WhatsApp", MessageCircle, Chat, "A customer asks for six seats on WhatsApp and a tour gets booked"],
  ["Bookings", CalendarDays, Bookings, "The tour is dropped into the day’s room bookings"],
  ["Seat map", LayoutGrid, Seats, "Six people take their seats on a floor map"],
  ["Dashboard", ChartNoAxesColumn, Today, "People in, tours and rooms booked, with a bar for each day of the week"],
  ["People", Users, People, "A leave request is approved and the week updates"],
  ["OKRs", Target, Goals, "Finishing a key result moves its objective forward"],
];

/** Walks through the apps while on screen. Picking one stops the walk so it stays put. */
export default function OsTour() {
  const box = useRef(null);
  const [tab, setTab] = useState(0);
  const [seen, setSeen] = useState(false);
  const [walk, setWalk] = useState(() => !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const [name, , Scene, label] = apps[tab];
  return (
    <figure className="os-tour" ref={box} data-seen={seen}>
      <div className="os-window">
        <div className="os-rail">
          {apps.map(([app, Icon], i) => (
            <button key={app} aria-label={app} aria-pressed={i === tab} onClick={() => { setTab(i); setWalk(false); }}>
              <Icon size={20} aria-hidden="true" /><span>{app}</span>
              {/* The bar is the timer: when it fills up, the next app opens. */}
              {i === tab && walk && <i className="os-time" onAnimationEnd={() => setTab((tab + 1) % apps.length)} />}
            </button>
          ))}
        </div>
        <div className="os-stage" key={name} role="img" aria-label={label}>
          <h3>{name}</h3>
          <Scene />
        </div>
        <button className="os-play" onClick={() => setWalk(!walk)} aria-label={walk ? "Stop the tour" : "Play the tour"}>{walk ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
      </div>
      <figcaption>Illustration with made-up data</figcaption>
    </figure>
  );
}
