import { Resume } from "../UI";
import { soundSource } from "../../source";
import Synth from "./Synth";
import "./header.css";

const lines = soundSource.trimEnd().split("\n");
const syntax = /(\b(?:const|function|for|let|of|if|new|while|return|break|continue)\b)/g;

function CodeSheet() {
  return (
    <div className="synth-sheet" aria-hidden="true">
      <pre><code>{lines.map((line, i) => (
        <span className="synth-line" key={i}>
          {line.split(syntax).map((part, j) => j % 2 ? <b key={j}>{part}</b> : part)}
        </span>
      ))}</code></pre>
    </div>
  );
}

export default function Header() {
  return (
    <header className="wrap" id="top">
      <nav className="synth-nav" aria-label="Main">
        <a href="#top">Dipesh Joshi</a>
        <a href="#lab">Playground</a>
        <a href="#stack">Tools</a>
        <a href="#experience">Work</a>
        <Resume />
        <a href="#contact">Contact</a>
      </nav>
      <div className="synth-hero">
        <CodeSheet />
        <h1>Software Engineer<span>.</span></h1>
        <p>Try the keys. I built you a little synth.</p>
        <Synth />
      </div>
    </header>
  );
}
