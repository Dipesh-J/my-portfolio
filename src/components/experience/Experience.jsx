import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Vector2 } from "three";
import { experience } from "../../content";
import { Logo, SectionTitle } from "../UI";

function Role({ job, index }) {
  const reduced = useReducedMotion();
  const tilt = useRef(new Vector2());
  const lift = useMotionValue(0);
  const turn = useMotionValue(0);
  const rotateX = useSpring(lift, { stiffness: 180, damping: 19 });
  const rotateY = useSpring(turn, { stiffness: 180, damping: 19 });

  function move(event) {
    if (reduced || event.pointerType !== "mouse") return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const local = tilt.current.set((event.clientX - left) / width - 0.5, (event.clientY - top) / height - 0.5);
    local.clampLength(0, 0.5).multiplyScalar(8);
    lift.set(-local.y);
    turn.set(local.x);
  }
  return (
    <motion.article className="job" onPointerMove={move}
      onPointerLeave={() => { lift.set(0); turn.set(0); }}
      style={{ rotateX, rotateY, rotate: [-2, 2, -2][index], transformPerspective: 950 }}
      whileHover={reduced ? undefined : { rotate: 0, y: -6 }}>
      <Logo id={job.logo} alt={job.company} />
      <span className="dates">{job.dates}</span>
      <h3>{job.title}</h3>
      <p>{job.description}</p>
    </motion.article>
  );
}

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <SectionTitle title="Experience" />
        <div className="jobs">
          {experience.map((job, i) => <Role key={job.company} job={job} index={i} />)}
        </div>
        <p className="education">B.Tech in Civil Engineering · Guru Gobind Singh Indraprastha University · 2018 to 2022</p>
      </div>
    </section>
  );
}
