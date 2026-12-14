import { useState } from "react";
import { MotionConfig } from "motion/react";
import { sampleTestimonials } from "./content";
import { SectionTitle } from "./components/UI";
import Header from "./components/header/Header";
import About from "./components/about/About";
import Experience from "./components/experience/Experience";
import Projects from "./components/projects/Projects";
import Tools from "./components/Tools";
import Marquee from "./components/Marquee";
import Contact from "./components/contact/Contact";

function Testimonials() {
  return (
    <section className="section wrap" id="testimonials">
      <SectionTitle title="Liner notes" />
      <div className="quotes">
        {sampleTestimonials.map(({ quote, role }) => (
          <figure key={role}>
            <figcaption className="micro">Sample testimonial</figcaption>
            <blockquote>“{quote}”</blockquote>
            <strong>{role}</strong>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [selected, select] = useState(0);
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#about">Skip to content</a>
      <Header />
      <main>
        <About />
        <Projects selected={selected} onSelect={select} />
        <Experience />
        <Tools onSelectDemo={select} />
        <Testimonials />
        <Marquee />
      </main>
      <Contact />
    </MotionConfig>
  );
}
