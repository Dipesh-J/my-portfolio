import { useEffect, useRef, useState } from "react";
import { openingMove } from "../projects/openings";

function positionKey(fen) {
  return fen.split(" ").slice(0, 4).join(" ");
}

// Keep a single lazy worker per board. A request id prevents late replies
// from a previous game or an undone position from touching the current one.
export default function usePawn(game, enabled, play) {
  const worker = useRef(null);
  const serial = useRef(0);
  const [failed, setFailed] = useState(null);

  useEffect(() => () => worker.current?.terminate(), []);

  useEffect(() => {
    if (!enabled || failed === game) return;
    const history = game.history({ verbose: true });
    const legal = game.moves({ verbose: true });
    const fromBook = openingMove(game.turn(), history.map(m => m.san), legal);
    const id = ++serial.current;
    let timeout;
    let reply;
    const start = performance.now();

    function answer(move) {
      clearTimeout(timeout);
      const delay = Math.max(0, 460 - (performance.now() - start));
      reply = setTimeout(() => play(move), delay);
    }

    function fail() {
      clearTimeout(timeout);
      worker.current?.terminate();
      worker.current = null;
      setFailed(game);
    }

    if (fromBook) {
      answer(fromBook.lan);
    } else {
      try {
        if (!worker.current) {
          worker.current = new Worker(window.__pawnWorkerURL || process.env.PUBLIC_URL + "/pawn/worker.js");
        }
        const engine = worker.current;
        engine.onerror = fail;
        engine.onmessage = ({ data }) => {
          if (data.id !== id) return;
          if (data.error || !legal.some(m => m.lan === data.move)) return fail();
          answer(data.move);
        };
        const fens = [...history.map(m => m.before), game.fen()];
        const seen = new Set(fens.map(positionKey));
        const repeats = legal.filter(m => seen.has(positionKey(m.after)));
        timeout = setTimeout(fail, 20000);
        engine.postMessage({ id, fens, legal: legal.map(m => m.lan), repetitions: repeats.map(m => m.lan) });
      } catch {
        fail();
      }
    }
    return () => {
      clearTimeout(timeout);
      clearTimeout(reply);
      if (worker.current) {
        worker.current.onmessage = null;
        worker.current.onerror = null;
      }
    };
  }, [game, enabled, failed, play]);

  return { error: failed === game, retry: () => setFailed(null) };
}
