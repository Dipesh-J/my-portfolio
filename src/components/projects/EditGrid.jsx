import { useRef, useState } from "react";
import "./edit-grid.css";

export const columns = 23;
export const rows = 11;

// Fill in skipped squares during fast drags, including on low refresh rate screens.
function interpolate(from, to, columns) {
  const x = from % columns;
  const y = Math.floor(from / columns);
  const dx = to % columns - x;
  const dy = Math.floor(to / columns) - y;
  const count = Math.max(Math.abs(dx), Math.abs(dy));
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / count;
    return Math.round(y + dy * t) * columns + Math.round(x + dx * t);
  });
}

export default function EditGrid({
  label, begin, cell,
  columnCount = columns, rowCount = rows,
}) {
  const [focus, setFocus] = useState(0);
  const drag = useRef(null);

  function paint(e) {
    const grid = e.currentTarget;
    const rect = grid.getBoundingClientRect();
    const col = Math.floor((e.clientX - rect.left - grid.clientLeft) * columnCount / grid.clientWidth);
    const row = Math.floor((e.clientY - rect.top - grid.clientTop) * rowCount / grid.clientHeight);
    if (col < 0 || col >= columnCount || row < 0 || row >= rowCount) return;
    const index = row * columnCount + col;
    if (e.type === "pointerdown") {
      if (e.button !== 0 || drag.current) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, last: index, ...begin(index) };
      setFocus(index);
    }
    const stroke = drag.current;
    if (!stroke || stroke.id !== e.pointerId || stroke.last === index) return;
    stroke.move(interpolate(stroke.last, index, columnCount));
    stroke.last = index;
  }

  function finish(e) {
    if (drag.current?.id !== e.pointerId) return;
    if (e.type === "pointerup") paint(e);
    drag.current.finish?.();
    drag.current = null;
  }

  function navigate(e) {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columnCount, ArrowDown: columnCount }[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = focus + delta;
    if (Math.abs(next % columnCount - focus % columnCount) > 1 || !e.currentTarget.children[next]) return;
    e.currentTarget.children[next].focus({ preventScroll: true });
  }

  return (
    <div className="edit-grid" role="group" aria-label={label}
      style={{ "--cols": columnCount }} onPointerDown={paint} onPointerMove={paint}
      onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
      onKeyDown={navigate}>
      {Array.from({ length: rowCount * columnCount }, (_, i) => (
        <button type="button" key={i} tabIndex={focus === i ? 0 : -1}
          aria-label={`Row ${Math.floor(i / columnCount) + 1}, column ${i % columnCount + 1}`}
          onFocus={() => setFocus(i)}
          onClick={e => { if (!e.detail && !drag.current) begin(i).finish?.(); }}
          {...cell(i)} />
      ))}
    </div>
  );
}
