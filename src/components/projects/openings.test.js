import { Chess } from "chess.js";
import { openingMove } from "./openings";

function choose(game) {
  return openingMove(game.turn(), game.history(), game.moves({ verbose: true }));
}

// Play through both sides so every suggested move must be legal in its position.
function replay(side, line) {
  const game = new Chess();
  for (const san of line.split(" ")) {
    if (game.turn() === side) expect(choose(game)?.san).toBe(san);
    game.move(san);
  }
  return game;
}

test.each([
  ["w", "d4 Nf6 Nc3 d5 Bf4 e6"],
  ["b", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2"],
  ["b", "c4 Nf6 Nc3 g6 d4 Bg7 e4 d6 f3 O-O Be3"],
  ["b", "Nf3 Nf6 g3 g6 Bg2 Bg7 O-O d6 d4 O-O c4"],
  ["b", "e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Be2"],
])("completes the setup for %s and hands off after %s", (side, line) => {
  expect(choose(replay(side, line))).toBeUndefined();
});

test.each([
  ["w", "d4 d5 Nc3 Nf6 Bf4 Nc6 Nb5 e5 Bxe5 Nxe5 dxe5"],
  ["w", "d4 c6 Nc3 d5 Bf4 Nf6 f3 h6 e3 g5 Bg3"],
  ["b", "e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Bd3 O-O Be3 Bg4"],
  ["b", "e4 d6 Qf3 Nf6 Bc4 g6 Nc3 Bg7 Nd5 O-O Nxf6+ Bxf6"],
])("keeps the continuation for %s in %s", (side, line) => {
  replay(side, line);
});

test.each([
  ["w", "d4 e5"],
  ["w", "d4 b5 Nc3 b4"],
  ["w", "d4 d5 Nc3 Nf6 Bf4 e6"],
  ["b", "e4 d6 d4 Nf6 e5"],
  ["b", "d4 Nf6 g4 g6 g5"],
  ["b", "d4 Nf6 c4 g6 Bh6"],
  ["b", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Qa4+"],
  ["b", "d4 Nf6 Bg5 g6 Bxf6"],
])("leaves %s to Pawn after %s", (side, line) => {
  expect(choose(replay(side, line))).toBeUndefined();
});

test("never substitutes a different move when the plan is unavailable", () => {
  const game = new Chess();
  const legal = game.moves({ verbose: true }).filter(move => move.san !== "d4");
  expect(openingMove("w", [], legal)).toBeUndefined();
});
