import { useEffect, useState } from "react";

// A separate, short-lived UCI search keeps hints independent of Pawn's replies.
export default function useHint(game, enabled) {
  const [request, setRequest] = useState(null);
  const hint = enabled && request?.game === game ? request : null;

  useEffect(() => {
    if (hint?.status !== "thinking") return;
    let engine;
    let cancelled = false;
    const timeout = setTimeout(() => finish(), 15000);

    function stop() {
      cancelled = true;
      clearTimeout(timeout);
      engine?.terminate();
    }

    function finish(move) {
      if (cancelled) return;
      stop();
      setRequest({ game, status: move ? "ready" : "failed", move });
    }

    try {
      const url = window.__hintWorkerURL || process.env.PUBLIC_URL + "/stockfish/stockfish-19-lite-single.js";
      engine = new Worker(url);
      engine.onerror = () => finish();
      engine.onmessage = ({ data }) => {
        if (cancelled || typeof data !== "string") return;
        if (data === "uciok") engine.postMessage("isready");
        if (data === "readyok") {
          // Supply the full game so the engine can detect repeated positions.
          const moves = game.history({ verbose: true });
          const start = moves[0]?.before || game.fen();
          const line = moves.length ? " moves " + moves.map(move => move.lan).join(" ") : "";
          engine.postMessage("position fen " + start + line);
          engine.postMessage("go movetime 450");
        }
        if (data.startsWith("bestmove ")) {
          const lan = data.split(" ")[1];
          finish(game.moves({ verbose: true }).find(move => move.lan === lan));
        }
      };
      engine.postMessage("uci");
    } catch {
      finish();
    }
    return stop;
  }, [game, hint]);

  function toggleHint() {
    if (enabled) setRequest(hint && hint.status !== "failed" ? null : { game, status: "thinking" });
  }

  return { hint, toggleHint };
}
