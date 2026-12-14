import { ArrowUpRight } from "lucide-react";
import { useRef, useEffect } from "react";
import { animate, createDrawable } from "animejs";
import { useInView, useReducedMotion } from "motion/react";
import portrait from "../../assets/self2.jpeg";
import { profiles } from "../../content";
import { Logo, SectionTitle } from "../UI";

function Scaler() {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!visible || reduced) return;
    const animation = animate(createDrawable(ref.current), {
      draw: ["0 0", "0 1"], duration: 850, ease: "outQuad",
    });
    return () => animation.revert();
  }, [visible, reduced]);
  return (
    <span className="scaler">
      <Logo id="scaler.svg" alt="Scaler" />
      <svg aria-hidden="true" viewBox="0 0 128 12">
        <path ref={ref} d="M2 9Q45 0 126 4Q92 4 63 10" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export default function About() {
  return (
    <section className="section wrap" id="about">
      <SectionTitle title="About" />
      <div className="bio">
        <img className="portrait" src={portrait} loading="lazy" alt="Dipesh Joshi" width="400" height="457" />
        <div>
          <h3>Hi, I’m Dipesh.</h3>
          <p>I build interfaces, APIs and the databases behind them. My favorite part is making something complex feel as simple as pressing a key and hearing a note.</p>
          <p>Outside work I play chess, cricket and football. I’ve also solved over 230 problems on <a href={profiles[2][1]}>LeetCode<ArrowUpRight size={15} aria-hidden="true" /></a>.</p>
        </div>
        <aside>
          <h3 className="micro">Currently</h3>
          <Scaler />
          <p>I joined Scaler in July 2025 to deepen my software engineering skills alongside work.</p>
        </aside>
      </div>
    </section>
  );
}
