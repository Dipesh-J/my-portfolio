import { lazy, Suspense } from "react";
import portrait from "./assets/self2.jpeg";
import { email, experience, projects, skills } from "./content";
import { Logo, Resume } from "./components/UI";
import Stage from "./components/demos/Stage";
import Contact from "./components/contact/Contact";

const ChessGame = lazy(() => import("./components/chess/ChessGame"));

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav wrap" id="top">
        <a className="me" href="#top">Dipesh Joshi</a>
        <nav aria-label="Main">
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="main">
        <div className="wrap">
          <div className="hero">
            <h1>I build the tools teams run their work on.</h1>
            <div>
              <p>I’m a full stack developer in Bangalore. I turn slow, manual processes into software people can trust. Here are three of them to try.</p>
              <div className="actions">
                <Resume className="key primary" />
                <a className="key" href={`mailto:${email}`}>Email me</a>
              </div>
            </div>
          </div>
          <Stage />
        </div>

        <section className="wrap section" id="experience">
          <h2>Experience</h2>
          {experience.map(job => (
            <article className="job" key={job.company}>
              <div className="job-head">
                <Logo id={job.logo} alt={job.company} />
                <h3>{job.title}</h3>
                <p>{job.dates}</p>
              </div>
              <ul>{job.points.map(p => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}
        </section>

        <section className="wrap section" id="projects">
          <h2>Side projects</h2>
          <ul className="projects">
            {projects.map(p => (
              <li key={p.name}>
                <h3>{p.name}</h3>
                <div className="project">
                <div><p>{p.description}</p><small>{p.stack}</small></div>
                <div className="links">
                  <a href={p.demo} target="_blank" rel="noreferrer" aria-label={`Open ${p.name}`}>Open</a>
                  {p.source && <a href={p.source} target="_blank" rel="noreferrer" aria-label={`${p.name} source code`}>Code</a>}
                </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap section about" id="about">
          <img src={portrait} loading="lazy" alt="Dipesh Joshi" width="400" height="457" />
          <div>
            <h2>About me</h2>
            <p>I trained as a civil engineer, then moved to software in 2022. I like working close to the people who use what I build.</p>
            <p>Outside my job I’m studying at Scaler, and I’ve solved more than 230 LeetCode problems.</p>
            <dl>{skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              <div><dt>Education</dt><dd>B.Tech in Civil Engineering, Guru Gobind Singh Indraprastha University, 2022</dd></div>
            </dl>
          </div>
        </section>

        <section className="wrap section" id="chess" aria-label="Chess">
          <Suspense fallback={<p className="empty">Setting up the board</p>}><ChessGame active /></Suspense>
        </section>
      </main>
      <Contact />
    </>
  );
}
