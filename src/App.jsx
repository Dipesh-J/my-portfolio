import { useEffect, useRef, useState } from "react";
import portrait from "./assets/portrait.webp";
import { skills } from "./content";
import Hero from "./components/Hero";
import Work from "./components/Work";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import { Extra, later, Resume } from "./components/UI";

const Glass = later(() => import("@samasante/liquid-glass").then(m => ({ default: m.Glass })));
const ChessGame = later(() => import("./components/chess/ChessGame"));

// Chrome and Edge bend the page through the bar. Safari and Firefox get the same bar, frosted.
const bend = { frost: 5, strength: 0.09, depth: 0.5, curvature: 0.25, bend: 0.9, bendWidth: 0.34, dispersion: 0.35, sheen: 0.7, glow: 0.15, saturate: 1.35, brightness: 0.04 };

function Nav() {
  const mark = useRef(null);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    watch.observe(mark.current);
    return () => watch.disconnect();
  }, []);
  return (
    <>
      <div className="nav-mark" ref={mark} />
      <header className="nav" data-floating={away} key={away}>
        {away && <Extra instead={<i className="pane frost" />}><Glass className="pane" aria-hidden="true" optics={bend}><i /></Glass></Extra>}
        <a className="me" href="#top">Dipesh Joshi</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        {away && <Resume className="key ink" short />}
      </header>
    </>
  );
}

/** Mounts its children shortly before they scroll into view. */
function Later({ children }) {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); watch.disconnect(); } }, { rootMargin: "700px" });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  return <div className="later" ref={box}>{near && <Extra>{children}</Extra>}</div>;
}

export default function App() {
  const hero = useRef(null);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero ref={hero} />
        <Work onRun={job => hero.current.show(job)} />
        <Projects />
        <section className="about" id="about">
          <div className="wrap">
            <img src={portrait} loading="lazy" alt="Dipesh Joshi, smiling and looking to the side" width="1100" height="971" />
            <div>
              <h2>I started out in civil engineering.</h2>
              <p>I moved to software in 2022. I like working close to the people who use what I build, and I’m comfortable explaining technical decisions to non-technical teams.</p>
              <p>I’ve solved more than 230 LeetCode problems.</p>
              <dl>
                {skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                <div><dt>Studying</dt><dd>Software engineering at Scaler Academy, since July 2025: DSA, SQL, full stack and AI integration</dd></div>
                <div><dt>Education</dt><dd>B.Tech in Civil Engineering, Guru Gobind Singh Indraprastha University, 2018 to 2022</dd></div>
              </dl>
            </div>
          </div>
        </section>
        <section className="wrap" id="chess" aria-label="Chess"><Later><ChessGame active /></Later></section>
      </main>
      <Contact />
    </>
  );
}
