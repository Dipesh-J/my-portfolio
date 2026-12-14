import { useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, CodeXml, Grid2X2 } from "lucide-react";
import { SectionTitle } from "../UI";
import { boardSource, pixelSource } from "../../source";
import ChessGame from "../chess/ChessGame";
import Piece from "../chess/Piece";
import Pixel from "./Pixel";
import "./projects.css";

const tracks = [
  {
    name: "Chess", Demo: ChessGame, source: boardSource,
    icon: <Piece type="n" color="w" />,
    notes: <>The board supports touch, drag and keyboard controls. <a href="https://github.com/d3xvn/pawn" rel="noreferrer" target="_blank">Pawn<ArrowUpRight size={14} aria-hidden="true" /></a> plays against you. <a href="https://github.com/nmrugg/stockfish.js/tree/v19.0.2" rel="noreferrer" target="_blank">Stockfish<ArrowUpRight size={14} aria-hidden="true" /></a> finds hints on your device.</>,
  },
  {
    name: "Pixel studio", Demo: Pixel, source: pixelSource,
    icon: <Grid2X2 size={17} aria-hidden="true" />,
    notes: "Each stroke edits a draft. Lifting your finger adds one entry to the history, even if you painted dozens of pixels.",
  },
];

export default function Projects({ selected, onSelect }) {
  const [inspect, setInspect] = useState(false);
  const track = tracks[selected];

  return (
    <section className="wrap section" id="lab">
      <SectionTitle title="Playground" />
      <div className="workstation">
        <div className="track-list">
          <div className="track-buttons" role="group" aria-label="Playground demos">
            {tracks.map(({ name, icon }, i) => (
              <button key={name} aria-pressed={i === selected} onClick={() => onSelect(i)}>
                {icon}{name}
              </button>
            ))}
          </div>
          <button className="text-button" aria-label={inspect ? "Hide source" : "View source"} aria-expanded={inspect} aria-controls="source"
            onClick={() => setInspect(!inspect)}>
            <CodeXml size={18} aria-hidden="true" />{inspect ? "Hide source" : "View source"}
          </button>
        </div>
        <div className="source-panel" hidden={!inspect} id="source">
          <p>{track.notes}</p>
          <pre key={selected} tabIndex={0} aria-label={`${track.name} source code`}><code>{track.source}</code></pre>
        </div>
        <div className="instrument">
          {tracks.map(({ Demo, name }, i) => (
            <motion.div key={name} hidden={i !== selected} initial={false}
              animate={{ opacity: i === selected ? 1 : 0 }} transition={{ duration: 0.17 }}>
              <Demo active={i === selected} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
