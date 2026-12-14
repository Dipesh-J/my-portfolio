import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Piece, { pieceNames } from "./Piece";
import "./board.css";

const squares = Array.from({ length: 64 }, (_, i) => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8)));
const arrows = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 };

function HintArrow({ move, order }) {
  const from = order.indexOf(move.from);
  const to = order.indexOf(move.to);
  const x = from % 8 + 0.5;
  const y = Math.floor(from / 8) + 0.5;
  const dx = to % 8 + 0.5 - x;
  const dy = Math.floor(to / 8) + 0.5 - y;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;

  return (
    <svg className="ch-hint" viewBox="0 0 8 8" aria-hidden="true">
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <path d={`M.32 -.075 H${length - .38} v-.14 L${length} 0 l-.38 .215 v-.14 H.32 Z`} />
      </g>
    </svg>
  );
}

export default function Board({ game, flipped, disabled, onMove, hint }) {
  const board = useRef(null);
  const pointer = useRef(null);
  const [drag, setDrag] = useState(null);
  const [selected, select] = useState(null);
  const [promotion, setPromotion] = useState(null);
  const [focus, setFocus] = useState(flipped ? "e7" : "e2");
  const order = flipped ? [...squares].reverse() : squares;
  const turn = game.turn();
  const last = useMemo(() => game.history({ verbose: true }).at(-1), [game]);
  const inCheck = game.isCheck();
  const moves = useMemo(() => selected ? game.moves({ square: selected, verbose: true }) : [], [game, selected]);

  // Slide Pawn's reply from the previous square, including the rook on castling.
  const previous = useRef(game.fen());
  useLayoutEffect(() => {
    const advanced = last?.before === previous.current;
    previous.current = game.fen();
    if (!advanced || disabled || !board.current.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function slide(from, to) {
      const start = board.current.querySelector(`[data-square="${from}"]`).getBoundingClientRect();
      const end = board.current.querySelector(`[data-square="${to}"]`);
      const { left, top } = end.getBoundingClientRect();
      return end.querySelector(".ch-piece").animate([
        { transform: `translate(${start.left - left}px, ${start.top - top}px)` },
        { transform: "translate(0, 0)" },
      ], { duration: 210, easing: "cubic-bezier(.2,.8,.25,1)" });
    }
    const animations = [slide(last.from, last.to)];
    const rank = last.from[1];
    if (last.isKingsideCastle()) animations.push(slide("h" + rank, "f" + rank));
    if (last.isQueensideCastle()) animations.push(slide("a" + rank, "d" + rank));
    return () => animations.forEach(animation => animation.cancel());
  }, [game, last, disabled, flipped]);

  useEffect(() => {
    pointer.current = null;
    setDrag(null);
    select(null);
    setPromotion(null);
  }, [game, flipped, disabled]);

  function focusSquare(square) {
    setFocus(square);
    board.current.querySelector(`[data-square="${square}"]`)?.focus({ preventScroll: true });
  }

  function play(from, to) {
    const options = from === selected ? moves : game.moves({ square: from, verbose: true });
    const move = options.find(candidate => candidate.to === to);
    if (!move) return;
    if (move.promotion) {
      setPromotion({ from, to });
      return;
    }
    select(null);
    focusSquare(to);
    onMove(move.lan);
  }

  function tap(square) {
    if (disabled || promotion) return;
    if (square === selected) select(null);
    else if (game.get(square)?.color === turn) select(square);
    else if (selected) play(selected, square);
  }

  function movePointer(e) {
    const press = pointer.current;
    if (!press || press.id !== e.pointerId) return;
    if (!press.moving && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5) return;
    const rect = board.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    press.moving = true;
    press.target = x >= 0 && y >= 0 && x < 1 && y < 1
      ? order[8 * Math.floor(y * 8) + Math.floor(x * 8)] : null;
    select(press.from);
    setDrag({ from: press.from, target: press.target, x, y });
  }

  function finish(e) {
    const press = pointer.current;
    if (!press || press.id !== e.pointerId) return;
    if (e.type === "pointerup") movePointer(e);
    pointer.current = null;
    setDrag(null);
    if (e.type !== "pointerup") return;
    if (!press.moving) tap(press.from);
    else if (press.target) play(press.from, press.target);
  }

  function navigate(e, i) {
    if (e.key === "Escape") select(null);
    const delta = arrows[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = i + delta;
    if (order[next] && Math.abs(next % 8 - i % 8) <= 1) focusSquare(order[next]);
  }

  function promote(piece) {
    const { from, to } = promotion;
    setPromotion(null);
    select(null);
    if (piece) onMove(from + to + piece);
    // The squares become focusable after the promotion chooser unmounts.
    requestAnimationFrame(() => { if (board.current) focusSquare(piece ? to : from); });
  }

  return (
    <div className="ch-board" role="group" aria-label="Chessboard. Use arrow keys to move and Space to select." ref={board}>
      {order.map((square, i) => {
        const piece = game.get(square);
        const mine = piece?.color === turn;
        const legal = moves.some(m => m.to === square);
        const check = mine && piece.type === "k" && inCheck;
        const dark = (Math.floor(i / 8) + i) % 2;
        const label = piece ? `${piece.color === "w" ? "White" : "Black"} ${pieceNames[piece.type]}` : "empty";
        const suggested = hint?.from === square ? "from" : hint?.to === square ? "to" : null;
        return (
          <button type="button" key={square} data-square={square}
            className={`ch-cell${dark ? " ch-dark" : ""}`}
            aria-label={`${square}, ${label}${check ? ", in check" : ""}${legal ? ", legal move" : ""}${suggested ? ", suggested " + (suggested === "from" ? "piece" : "destination") : ""}`}
            aria-pressed={selected === square}
            aria-disabled={!!disabled}
            disabled={!!promotion}
            tabIndex={focus === square ? 0 : -1}
            data-last={last?.from === square || last?.to === square || undefined}
            data-hint={suggested}
            data-legal={legal ? (piece ? "capture" : "move") : undefined}
            data-check={check || undefined}
            data-target={drag?.target === square || undefined}
            data-origin={drag?.from === square || undefined}
            data-movable={!disabled && mine ? true : undefined}
            onFocus={() => setFocus(square)}
            onKeyDown={e => navigate(e, i)}
            onClick={e => { if (!e.detail || !mine) tap(square); }}
            onPointerDown={e => {
              if (disabled || !mine || e.button !== 0 || pointer.current) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: square };
            }}
            onPointerMove={movePointer}
            onPointerUp={finish}
            onLostPointerCapture={finish}
            onPointerCancel={finish}>
            {i % 8 === 0 && <span className="ch-rank" aria-hidden="true">{square[1]}</span>}
            {i >= 56 && <span className="ch-file" aria-hidden="true">{square[0]}</span>}
            {piece && <Piece {...piece} />}
          </button>
        );
      })}
      {hint && !drag && !promotion && <HintArrow move={hint} order={order} />}
      {drag && <div className="ch-drag" style={{ left: drag.x * 100 + "%", top: drag.y * 100 + "%" }}>
        <Piece {...game.get(drag.from)} />
      </div>}
      {promotion && (
        <div className="ch-promotion" role="dialog" aria-label="Choose a promotion"
          onKeyDown={e => { if (e.key === "Escape") promote(null); }}>
          <div>
            <strong>Promote to</strong>
            {["q", "r", "b", "n"].map(type => (
              <button type="button" key={type} autoFocus={type === "q"} onClick={() => promote(type)}
                aria-label={`Promote to ${pieceNames[type]}`}>
                <Piece type={type} color={turn} />
              </button>
            ))}
            <button className="ch-cancel" type="button" onClick={() => promote(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
