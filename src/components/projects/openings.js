// Continue beyond the setup only when both sides follow the same line.
// The first Black line reaches the same position via 1.e4 d6 2.d4 Nf6.
const lines = {
  w: [
    "d4 d5 Nc3 Nf6 Bf4 Nc6 Nb5 e5 Bxe5 Nxe5 dxe5".split(" "),
    "d4 c6 Nc3 d5 Bf4 Nf6 f3 h6 e3 g5 Bg3".split(" "),
  ],
  b: [
    "e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Bd3 O-O Be3 Bg4".split(" "),
    "e4 d6 Qf3 Nf6 Bc4 g6 Nc3 Bg7 Nd5 O-O Nxf6+ Bxf6".split(" "),
  ],
};

const jobava = ["d4", "Nc3", "Bf4"];
const kingsIndian = ["Nf6", "g6", "Bg7", "d6", "O-O"];
const pirc = ["d6", "Nf6", "g6", "Bg7", "O-O"];

const threats = {
  w: ["e5", "e4", "g5", "b4", "Qh4"],
  b: ["e5", "g5", "h6", "Bh6", "Qh5", "Ng5"],
};

export function openingMove(side, history, legal) {
  const line = lines[side].find(moves => history.every((san, i) => moves[i] === san));
  if (line) return legal.find(move => move.san === line[history.length]);

  const plan = side === "w" ? jobava : history[0] === "e4" ? pirc : kingsIndian;
  const turn = Math.floor(history.length / 2);
  if (turn >= plan.length) return;

  // Let Pawn handle tactics and deviations instead of blindly finishing the setup.
  for (const [i, san] of history.entries()) {
    if (i % 2 === (side === "w" ? 0 : 1)) {
      if (san !== plan[Math.floor(i / 2)]) return;
    } else if (/[x+#]/.test(san) || threats[side].includes(san)) return;
  }
  return legal.find(move => move.san === plan[turn]);
}
