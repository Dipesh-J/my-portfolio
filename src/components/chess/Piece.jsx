const shapes = {
  p: (
    <>
      <path d="M19 48Q26 42 26 34L22 32Q21 30 23 28L26 27A10 10 0 1 1 38 27L41 28Q43 30 42 32L38 34Q38 42 45 48Z" />
      <path className="ch-detail" d="M25 32H39" />
    </>
  ),
  r: (
    <>
      <path d="M17 48L21 42V27L14 21V8H22V15H28V8H36V15H42V8H50V21L43 27V42L47 48Z" />
      <path className="ch-detail" d="M16 21H48M21 27H43M21 42H43" />
    </>
  ),
  n: (
    <>
      <path d="M17 49C18 41 24 38 30 34Q33 32 34 27L24 32L19 38L10 34L11 28L23 13L22 5L31 10L38 6L39 12C52 17 53 34 50 49Z" />
      <path className="ch-detail" d="M38 15Q49 21 45 40M22 23L25 21M16 31L17 30M29 14L30 11" />
    </>
  ),
  b: (
    <>
      <path d="M18 49Q25 43 24 39C10 30 23 20 32 11C41 20 54 30 40 39Q39 43 46 49Z" />
      <circle cx="32" cy="9" r="4.5" />
      <path className="ch-detail" d="M40 21L31 30M23 38H41M25 43H39" />
    </>
  ),
  q: (
    <>
      <path d="M17 48L21 39L10 16L24 29L21 11L32 27L43 11L40 29L54 16L43 39L47 48Z" />
      {[[10, 16], [21, 10], [43, 10], [54, 16]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3.6" />
      ))}
      <path d="M32 29L29 11L32 8L35 11Z" />
      <circle cx="32" cy="7" r="3.6" />
      <path className="ch-detail" d="M20 37Q32 32 44 37M21 42Q32 38 43 42" />
    </>
  ),
  k: (
    <>
      <path d="M32 4V17M26 9H38" strokeWidth="4" />
      <path d="M16 49L19 41C1 23 18 14 28 24L32 32L36 24C46 14 63 23 45 41L48 49Z" />
      <path d="M27 22C25 12 39 12 37 22Q37 27 32 36Q27 27 27 22Z" />
      <path className="ch-detail" d="M27 23Q28 28 32 36Q36 28 37 23" />
      <path className="ch-detail" d="M19 39Q32 33 45 39M19 44Q32 38 45 44" />
    </>
  ),
};

export const pieceNames = { p: "pawn", r: "rook", n: "knight", b: "bishop", q: "queen", k: "king" };

export default function Piece({ type, color }) {
  return (
    <svg className={`ch-piece ch-${color}`} viewBox="0 0 64 64" aria-hidden="true"
      strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" focusable="false">
      <g transform={type === "p" ? "translate(5 6) scale(.84 .9)" : undefined}>
        {shapes[type]}
        <path d="M17 48H47Q50 48 50 53L52 56V59H12V56L14 53Q14 48 17 48Z" />
        <path className="ch-detail" d="M15 52H49" />
      </g>
    </svg>
  );
}
