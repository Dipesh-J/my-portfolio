import { useState } from "react";
import { Undo2, Redo2, Eraser, Trash2, Download } from "lucide-react";
import EditGrid, { columns, rows } from "./EditGrid";

const palette = [
  ["Erase", "#20302b"], ["Orange", "#ff712f"], ["Lime", "#cefb83"],
  ["Ivory", "#fff4d4"], ["Blue", "#81c2ff"], ["Pink", "#f78cb7"],
];
const initial = Uint8Array.from([
  "00000000000000000000000",
  "00000000011111000000000",
  "00000001100000110000000",
  "00000010022222001000300",
  "00300010222222201003330",
  "03330110202220201100300",
  "00300110202220201100000",
  "00000110222222201100000",
  "00000010220002201000000",
  "00000000022222000000000",
  "00000000000000000000000",
].join(""), Number);

function download(board) {
  const canvas = document.createElement("canvas");
  canvas.width = columns * 48;
  canvas.height = rows * 48;
  const context = canvas.getContext("2d");
  board.forEach((color, i) => {
    context.fillStyle = palette[color][1];
    context.fillRect((i % columns) * 48, Math.floor(i / columns) * 48, 48, 48);
  });
  const link = document.createElement("a");
  link.download = "pixel-sketch.png";
  link.href = canvas.toDataURL();
  link.click();
}

export default function Pixel() {
  const [ink, setInk] = useState(1);
  const [states, setStates] = useState([initial]);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState(null);
  const board = draft || states[index];
  const empty = !board.some(Boolean);

  function commit(next) {
    // A fresh edit cuts off the redo branch.
    setStates([...states.slice(0, index + 1), next]);
    setIndex(index + 1);
  }

  function begin(i) {
    const color = board[i] === ink ? 0 : ink;
    let next = board;
    function move(cells) {
      next = next.slice();
      cells.forEach(cell => { next[cell] = color; });
      setDraft(next);
    }
    move([i]);
    return {
      move,
      finish() {
        setDraft(null);
        if (next.some((value, j) => value !== board[j])) commit(next);
      },
    };
  }

  function shortcut(e) {
    if (draft || !(e.ctrlKey || e.metaKey)) return;
    const key = e.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    e.preventDefault();
    const step = key === "y" || e.shiftKey ? 1 : -1;
    setIndex(Math.max(0, Math.min(states.length - 1, index + step)));
  }

  return (
    <div className="pixel-panel" onKeyDown={shortcut}>
      <p>Pick a color and draw. Undo takes back a whole stroke.</p>
      <div className="edit-controls">
        <div className="edit-palette" role="group" aria-label="Ink">
          {palette.map(([name, color], i) => (
            <button type="button" key={name} title={name} aria-label={name}
              style={{ "--swatch": color }} aria-pressed={ink === i}
              onClick={() => setInk(i)}>{i === 0 && <Eraser aria-hidden="true" size={16} />}</button>
          ))}
        </div>
        <output>{index === states.length - 1
          ? `${index} ${index === 1 ? "edit" : "edits"}`
          : `${index} of ${states.length - 1} edits`}</output>
      </div>
      <EditGrid label="Drawing grid. Use arrows to move and Space to paint."
        begin={begin} cell={i => ({
          title: board[i] ? palette[board[i]][0] : "Empty",
          "aria-pressed": !!board[i],
          style: { "--pixel": palette[board[i]][1] },
        })} />
      <div className="edit-controls">
        <button className="key" disabled={!!draft || !index} onClick={() => setIndex(index - 1)}><Undo2 size={16} aria-hidden="true" />Undo</button>
        <button className="key" disabled={!!draft || index === states.length - 1} onClick={() => setIndex(index + 1)}><Redo2 size={16} aria-hidden="true" />Redo</button>
        <button className="key" disabled={!!draft || empty} aria-label="Clear drawing"
          onClick={() => commit(new Uint8Array(board.length))}><Trash2 size={16} aria-hidden="true" />Clear</button>
        <button className="key dark" disabled={!!draft || empty} onClick={() => download(board)}><Download size={16} aria-hidden="true" />Save PNG</button>
      </div>
    </div>
  );
}
