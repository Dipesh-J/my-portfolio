import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Chess } from "chess.js";
import ChessGame, { gameStatus } from "./ChessGame";

test("distinguishes checkmate from a draw by repetition", () => {
  const game = new Chess();
  ["f3", "e5", "g4", "Qh4#"].forEach(san => game.move(san));
  expect(gameStatus(game, "w")).toBe("AI wins by mate");
  expect(gameStatus(game, "b")).toBe("You win by mate");
  game.reset();
  for (let i = 0; i < 2; i++) ["Nf3", "Nf6", "Ng1", "Ng8"].forEach(san => game.move(san));
  expect(gameStatus(game, "w")).toBe("Draw by repetition");
});

describe("playground", () => {
  const OriginalWorker = window.Worker;
  const click = name => fireEvent.click(screen.getByRole("button", { name }));
  const tick = () => act(() => { jest.advanceTimersByTime(600); });

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    window.Worker = OriginalWorker;
  });

  test("the visitor starts as Black without revealing the repertoire", () => {
    render(<ChessGame active />);
    expect(screen.getByRole("heading", { name: "Play against me" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Black" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("AI plays White")).toBeInTheDocument();
    tick();
    expect(screen.getByRole("button", { name: "d4, White pawn" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Your move");
    click(/^d7,/);
    click(/^d5,/);
    tick();
    click(/^g8,/);
    click(/^f6,/);
    tick();
    expect(screen.getByRole("button", { name: "f4, White bishop" })).toBeInTheDocument();
    expect(screen.queryByText(/opening|jobava|indian|pirc|played this line/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Challenge me on Chess.com @Dipesh_Girdan" })).toHaveAttribute(
      "href", "https://www.chess.com/member/dipesh_girdan"
    );
  });

  test("switching to White cancels the first AI move and undo cancels a reply", () => {
    render(<ChessGame active />);
    click("White");
    tick();
    expect(screen.getByText("AI plays Black")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Your move");
    click(/^d2,/);
    click(/^d4,/);
    click("Undo");
    tick();
    expect(screen.getByRole("button", { name: "d2, White pawn" })).toBeInTheDocument();
    click("Black");
    tick();
    expect(screen.getByRole("button", { name: "d4, White pawn" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
    click(/^d7,/);
    click(/^d5,/);
    tick();
    expect(screen.getByRole("button", { name: "c3, White knight" })).toBeInTheDocument();
  });

  test("hint evaluates the player's position, survives a flip and never moves the piece", () => {
    let engine;
    window.Worker = class {
      constructor() { engine = this; }
      postMessage = jest.fn();
      terminate = jest.fn();
    };
    render(<ChessGame active />);
    const hint = screen.getByRole("button", { name: "Hint" });
    expect(hint).toBeDisabled();
    tick();
    expect(engine).toBeUndefined();
    click("Hint");
    expect(engine.postMessage).toHaveBeenCalledWith("uci");
    act(() => engine.onmessage({ data: "uciok" }));
    act(() => engine.onmessage({ data: "readyok" }));
    expect(engine.postMessage).toHaveBeenCalledWith(expect.stringMatching(/^position fen .* moves d2d4$/));
    act(() => engine.onmessage({ data: "bestmove g8f6 ponder c2c4" }));
    expect(screen.getByText("knight g8 to f6")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Move history" })).not.toHaveTextContent("Nf6");
    click("Flip");
    expect(screen.getByRole("button", { name: /^g8, Black knight/ })).toHaveAttribute("data-hint", "from");
    expect(screen.getByRole("button", { name: /^f6, empty/ })).toHaveAttribute("data-hint", "to");
    click(/^g8,/);
    click(/^f6,/);
    expect(hint).toBeDisabled();
    expect(screen.queryByText("knight g8 to f6")).not.toBeInTheDocument();
  });

  test("a discarded position cannot receive a stale hint, and an invalid reply can be retried", () => {
    let engine;
    window.Worker = class {
      constructor() { engine = this; }
      postMessage() {}
      terminate = jest.fn();
    };
    render(<ChessGame active />);
    tick();
    click("Hint");
    const cancelled = engine;
    click("White");
    expect(cancelled.terminate).toHaveBeenCalled();
    act(() => cancelled.onmessage({ data: "bestmove g8f6" }));
    expect(screen.queryByText(/knight g8/)).not.toBeInTheDocument();
    click("Hint");
    act(() => engine.onmessage({ data: "bestmove a1a8" }));
    expect(screen.getByText(/Hint unavailable/)).toBeInTheDocument();
    click("Hint");
    act(() => engine.onmessage({ data: "bestmove e2e4" }));
    expect(screen.getByText("pawn e2 to e4")).toBeInTheDocument();
    click("Hint");
    expect(screen.queryByText("pawn e2 to e4")).not.toBeInTheDocument();
  });

  test("Pawn retries a failed load and ignores old replies after an undo", () => {
    const requests = [];
    window.Worker = class {
      postMessage(message) { requests.push({ worker: this, ...message }); }
      terminate() {}
    };
    render(<ChessGame active />);
    tick();
    click(/^e7,/);
    click(/^e5,/);
    act(() => requests[0].worker.onerror());
    click("Retry");
    expect(requests[1].legal).toContain("d4e5");
    click("Undo");
    expect(requests[1].worker.onmessage).toBeNull();
    click(/^e7,/);
    click(/^e5,/);
    const { worker, id } = requests[2];
    act(() => worker.onmessage({ data: { id: requests[1].id, move: "a2a3" } }));
    tick();
    expect(screen.getByRole("status")).toHaveTextContent("thinking");
    act(() => worker.onmessage({ data: { id, move: "d4e5" } }));
    tick();
    expect(screen.getByRole("button", { name: "e5, White pawn" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Your move");
  });
});
