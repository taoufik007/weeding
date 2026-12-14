// Ornements « brodés » autour du téléphone (dessins originaux en SVG)
const stitch = { fill: "none", strokeDasharray: "3 2.2", strokeLinecap: "round" };

function Leaf({ x, y, r = 0, s = 1, c = "#7f9a72" }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0C8-12 26-13 36 0C26 13 8 12 0 0Z" fill={c} stroke="#4f6b47" strokeWidth="1" />
      <path d="M3 0H32M11 0l8-6M11 0l8 6M20 0l7-5M20 0l7 5" {...stitch} stroke="#cfe0bd" strokeWidth=".9" />
    </g>
  );
}

function Rose({ x, y, s = 1, c = "#c9806a", light = "#f0c0a8" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-10" rx="10" ry="9" fill={c} stroke="#8d4c3e" strokeWidth=".8" transform={`rotate(${a})`} />
      ))}
      <circle r="10" fill={c} />
      <path d="M-7 1C-7-8 7-9 7-1C7 6-4 7-4 0C-4-4 3-4 3 0M-10 5Q0 14 10 4M-12-5Q-6-15 5-13" {...stitch} stroke={light} strokeWidth="1.6" />
    </g>
  );
}

function Blossom({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cy="-5" rx="3.6" ry="5" fill="#fbf5e8" stroke="#d8ccb0" strokeWidth=".6" transform={`rotate(${a})`} />
      ))}
      <circle r="2.6" fill="#e2b65c" />
    </g>
  );
}

const Swan = () => (
  <g>
    <path d="M58 72C30 82 10 66 14 46C22 54 30 52 40 54C52 56 56 52 56 40C56 28 44 30 46 18C48 6 66 6 70 18L76 24L66 23C62 14 54 18 58 27C70 40 76 64 58 72Z" fill="#f8f3e6" stroke="#c9bda2" strokeWidth="1.2" />
    <path d="M22 54Q34 68 52 64M26 62Q38 76 54 70M30 57Q42 62 56 56" {...stitch} stroke="#c2b496" strokeWidth="1.3" />
    <path d="M66 20L77 25L67 25Z" fill="#d98a4a" />
    <circle cx="61" cy="16" r="1.6" fill="#222" />
  </g>
);

const ART = {
  swans: (
    <svg viewBox="0 0 160 100">
      <Swan />
      <g transform="translate(160) scale(-1 1)"><Swan /></g>
      <path d="M12 82q18-7 36 0t36 0t36 0t30 0M34 91q14-5 28 0t28 0t28 0" {...stitch} stroke="#a9c3b4" strokeWidth="1.6" />
    </svg>
  ),
  lilies: (
    <svg viewBox="0 0 140 120">
      <Leaf x={70} y={112} r={-160} s={1.7} />
      <Leaf x={70} y={112} r={-20} s={1.7} />
      <Leaf x={70} y={110} r={-125} s={1.6} c="#66825c" />
      <Leaf x={70} y={110} r={-55} s={1.6} c="#66825c" />
      {[[34, 46, -30], [70, 30, 0], [106, 46, 30], [52, 68, -14], [90, 68, 16]].map(([x, y, r]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 34C-4 14-22 6-18-18C-6-14 2-20 4-28C10-14 22-10 16 6C12 18 4 20 0 34Z" fill="#fbf6ea" stroke="#cbbf9f" strokeWidth="1.2" />
          <path d="M-12-10Q-6 6 0 28M10-6Q8 8 2 26" {...stitch} stroke="#cdbf98" strokeWidth="1.1" />
          <path d="M1-14V8" stroke="#dcae45" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  ),
  locket: (
    <svg viewBox="0 0 120 130">
      <path d="M60 56C40 34 52 4 74 10C94 16 80 42 60 56" {...stitch} stroke="#e8c987" strokeWidth="2.4" />
      {[[36, 72, -14, "S"], [80, 68, 14, "Y"]].map(([x, y, r, letter]) => (
        <g key={letter} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 34C-34 12-28-20-12-18Q-2-17 0-6Q2-17 12-18C28-20 34 12 0 34Z" fill="#dcb768" stroke="#8a6a28" strokeWidth="1.5" />
          <path d="M0 27C-25 9-21-13-11-12Q-2-11 0-1Q2-11 11-12C21-13 25 9 0 27Z" {...stitch} stroke="#fff0bf" strokeWidth="1.3" />
          <text y="12" textAnchor="middle" fontFamily="'Pinyon Script', cursive" fontSize="22" fill="#6e5220">{letter}</text>
        </g>
      ))}
    </svg>
  ),
  envelope: (
    <svg viewBox="0 0 120 96">
      <rect x="6" y="10" width="108" height="78" rx="4" fill="#f4ecd9" stroke="#c9bda2" strokeWidth="1.4" />
      <path d="M6 88L50 50M114 88L70 50" stroke="#cdbf9f" strokeWidth="1.4" fill="none" />
      <path d="M6 12L60 58L114 12Z" fill="#fbf5e6" stroke="#c9bda2" strokeWidth="1.4" />
      <rect x="11" y="15" width="98" height="68" rx="3" {...stitch} stroke="#c6b48c" strokeWidth="1" />
      <Blossom x={38} y={27} s={1.1} />
      <Blossom x={82} y={27} s={1.1} />
      <Blossom x={28} y={72} />
      <Blossom x={92} y={72} />
      <circle cx="60" cy="56" r="11" fill="#c9a24b" stroke="#8a6a28" />
      <circle cx="60" cy="56" r="7" {...stitch} stroke="#fff0bf" />
    </svg>
  ),
  rings: (
    <svg viewBox="0 0 140 120">
      <Leaf x={84} y={66} r={-55} s={1.25} />
      <Leaf x={92} y={78} r={5} s={1.2} c="#66825c" />
      <Leaf x={56} y={86} r={150} s={1.3} />
      <Leaf x={70} y={90} r={62} />
      {[[52, 58], [84, 62]].map(([x, y]) => (
        <g key={x} fill="none">
          <circle cx={x} cy={y} r="28" stroke="#8a6a28" strokeWidth="10" />
          <circle cx={x} cy={y} r="28" stroke="#dcb768" strokeWidth="7.5" />
          <circle cx={x} cy={y} r="28" stroke="#fbe6a8" strokeWidth="6" strokeDasharray="1.6 4" />
        </g>
      ))}
      <circle cx="38" cy="34" r="5" fill="#fffaf0" stroke="#b9a77d" />
      <Blossom x={50} y={94} s={1.4} />
      <Blossom x={106} y={46} s={1.2} />
      <Blossom x={72} y={104} />
      <Rose x={116} y={94} s={0.7} c="#c56f7a" light="#f3bcc2" />
    </svg>
  ),
  roses: (
    <svg viewBox="0 0 130 140">
      <path d="M64 130Q50 96 34 64M66 130Q66 80 66 40M68 130Q82 96 96 68" fill="none" stroke="#66825c" strokeWidth="3" />
      <Leaf x={62} y={96} r={-165} s={1.2} />
      <Leaf x={70} y={96} r={-10} s={1.2} />
      <Leaf x={66} y={52} r={-105} s={1.2} c="#94a97c" />
      <Leaf x={52} y={76} r={-125} c="#66825c" />
      <Leaf x={80} y={76} r={-55} c="#66825c" />
      <Rose x={34} y={56} s={1.15} />
      <Rose x={96} y={60} s={1.05} c="#b96a55" />
      <Rose x={66} y={36} c="#dc9b80" light="#fbdac8" />
      <Rose x={64} y={76} s={1.25} c="#c47460" />
      <Blossom x={20} y={84} />
      <Blossom x={108} y={34} />
      <path d="M66 116C46 104 44 128 66 118C88 128 86 104 66 116M64 120l-10 18M68 120l12 16" fill="none" stroke="#e8c987" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  ),
  house: (
    <svg viewBox="0 0 150 110">
      <path d="M8 40L18 26H132L142 40Z" fill="#b9735c" stroke="#8d4c3e" />
      <path d="M52 26L75 8L98 26Z" fill="#f6efdf" stroke="#b9ab8b" />
      <rect x="14" y="40" width="122" height="60" fill="#f8f2e4" stroke="#c4b797" />
      <path d="M14 68H136M18 33H132" {...stitch} stroke="#d2c4a2" />
      {[24, 46, 92, 114].flatMap((x) => [46, 75].map((y) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="12" height="17" fill="#8fa9a2" stroke="#2f4f41" />
          <path d={`M${x + 6} ${y}v17M${x} ${y + 8}h12`} stroke="#f8f2e4" />
        </g>
      )))}
      <path d="M67 100V78a8 9 0 0 1 16 0v22Z" fill="#7d3b37" />
      <rect x="68" y="46" width="14" height="16" fill="#8fa9a2" stroke="#2f4f41" />
      {[[16, 92], [24, 98], [34, 96], [116, 97], [126, 93], [136, 98], [56, 97], [94, 97]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="7" fill="#66825c" />
      ))}
      {[[18, 90], [33, 93], [118, 94], [134, 94], [57, 94], [93, 95]].map(([x, y]) => (
        <Blossom key={x} x={x} y={y} s={0.6} />
      ))}
    </svg>
  ),
};

// position autour du téléphone, taille
const PLACES = [
  ["lilies", "left-[24%] -top-2 w-36"],
  ["swans", "left-0 top-8 w-32"],
  ["locket", "right-0 top-4 w-24"],
  ["envelope", "left-0 top-[43%] w-24"],
  ["rings", "right-0 top-[40%] w-[118px]"],
  ["roses", "left-2 bottom-0 w-28 z-20"],
  ["house", "right-0 bottom-3 w-32 z-20"],
];

export default function Ornaments() {
  return PLACES.map(([name, place], i) => (
    <div key={name} aria-hidden="true" className={`hr-float pointer-events-none absolute hidden sm:block ${place}`} style={{ animationDelay: `${-i * 0.9}s` }}>
      {ART[name]}
    </div>
  ));
}
