import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import { ArrowUpRight, FlipVertical2, Lightbulb, RefreshCw, RotateCcw, Undo2 } from "lucide-react";
import portrait from "../../assets/self2.jpeg";
import Board from "./Board";
import Piece, { pieceNames } from "./Piece";
import useHint from "./useHint";
import usePawn from "./usePawn";
import "./chess.css";

const colors = { w: "White", b: "Black" };

export function gameStatus(game, side) {
  if (game.isCheckmate()) return game.turn() === side ? "AI wins by mate" : "You win by mate";
  if (game.isStalemate()) return "Draw by stalemate";
  if (game.isThreefoldRepetition()) return "Draw by repetition";
  if (game.isInsufficientMaterial()) return "Draw by material";
  if (game.isDrawByFiftyMoves()) return "Draw by 50-move rule";
  if (game.turn() !== side) return "AI is thinking…";
  return game.isCheck() ? "Check! Your move" : "Your move";
}

function HintMessage({ hint }) {
  const move = hint?.move;
  return (
    <div className="chess-advice" aria-live="polite" aria-atomic="true">
      {hint?.status === "thinking" && "Finding a move…"}
      {hint?.status === "failed" && "Hint unavailable. Try again."}
      {move && <>
        <span>{pieceNames[move.piece]} {move.from} to {move.to}{move.promotion && `, promote to ${pieceNames[move.promotion]}`}</span>
        <strong>{move.san}</strong>
      </>}
    </div>
  );
}

function Score({ history, status, aiColor, error, retry, hint }) {
  const list = useRef(null);
  useEffect(() => { list.current.scrollTop = list.current.scrollHeight; }, [history, hint]);

  return (
    <div className="chess-score">
      <div className="chess-status">
        <span role="status">{error ? "AI unavailable" : status}</span>
        {error ? <button onClick={retry}><RefreshCw size={14} aria-hidden="true" />Retry</button>
          : <span className="chess-mode">AI plays {aiColor}</span>}
      </div>
      <div className="chess-notation" data-compact={!!hint} ref={list} role="region" aria-label="Move history" tabIndex={history.length ? 0 : -1}>
        {history.length ? history.map((san, index) => (
          index % 2 === 0 && <span key={index}>
            <b>{1 + index / 2}.</b> {san} {history[index + 1]}
          </span>
        )) : aiColor === "White" ? "White moves first." : "Pick a piece to see its moves."}
      </div>
      <HintMessage hint={hint} />
    </div>
  );
}

export default function ChessGame({ active }) {
  const [side, setSide] = useState("b");
  const [flipped, setFlipped] = useState(true);
  const [moves, setMoves] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const game = useMemo(() => {
    const current = new Chess();
    for (const move of moves) current.move(move);
    return current;
  }, [moves]);
  const history = useMemo(() => game.history(), [game]);
  const over = game.isGameOver();
  const myTurn = game.turn() === side;
  const play = useCallback(move => setMoves(previous => [...previous, move]), []);
  const { error, retry } = usePawn(game, active && !confirm && !myTurn && !over, play);
  const canPlay = active && !confirm && myTurn && !over;
  const { hint, toggleHint } = useHint(game, canPlay);

  const lastHuman = myTurn ? moves.length - 2 : moves.length - 1;

  function start(next) {
    if (lastHuman >= 0 && !over && !confirm) return setConfirm(next);
    setConfirm(null);
    setMoves([]);
    setSide(next);
    setFlipped(next === "b");
  }

  return (
    <div className="chess-game">
      <div className="chess-frame">
        <Board game={game} flipped={flipped} disabled={!canPlay} onMove={play} hint={hint?.move} />
      </div>

      <div className="chess-intro">
        <h3>Play against me<span aria-hidden="true">.</span></h3>
        <p>I play chess in my free time. This AI opponent runs entirely in your browser.</p>
      </div>

      <div className="chess-colors" role="group" aria-label="Choose your color">
        <span>Play as</span>
        {Object.entries(colors).map(([value, name]) => (
          <button key={value} className="key" aria-pressed={value === side}
            disabled={!!confirm} onClick={() => value !== side && start(value)}>
            <Piece type="k" color={value} />{name}
          </button>
        ))}
      </div>

      <div className="chess-readout">
        {confirm ? <div className="chess-confirm" role="group" aria-label="Confirm new game">
          <p>Start over as {colors[confirm]}?</p>
          <button autoFocus className="key" onClick={() => setConfirm(null)}>Keep playing</button>
          <button className="key primary" onClick={() => start(confirm)}>Start over</button>
        </div> : <Score history={history} status={gameStatus(game, side)}
          aiColor={side === "b" ? "White" : "Black"} error={error} retry={retry} hint={hint} />}
      </div>

      <div className="chess-actions">
        <button className="key hint-key" disabled={!canPlay} onClick={toggleHint}
          aria-pressed={hint?.status === "thinking" || hint?.status === "ready"}>
          <Lightbulb aria-hidden="true" />Hint
        </button>
        <button className="key" disabled={!!confirm || lastHuman < 0}
          onClick={() => setMoves(moves.slice(0, lastHuman))}><Undo2 aria-hidden="true" />Undo</button>
        <button className="key" disabled={!!confirm} onClick={() => setFlipped(!flipped)}>
          <FlipVertical2 aria-hidden="true" />Flip</button>
        <button className="key dark" disabled={!!confirm} onClick={() => start(side)}>
          <RotateCcw aria-hidden="true" />New game</button>
      </div>

      <a className="chess-challenge" href="https://www.chess.com/member/dipesh_girdan" target="_blank" rel="noreferrer">
        <img src={portrait} width="42" height="42" alt="" aria-hidden="true" />
        <span><strong>Challenge me on Chess.com</strong><small>@Dipesh_Girdan</small></span>
        <ArrowUpRight size={21} aria-hidden="true" />
      </a>
    </div>
  );
}
