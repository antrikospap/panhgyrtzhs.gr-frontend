const W = 1600;
const H = 760;

// Deterministic star field so the scene never shifts between renders.
const STARS = Array.from({ length: 70 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 24634.6345;
  const rx = a - Math.floor(a);
  const ry = b - Math.floor(b);
  return { x: Math.round(rx * W), y: Math.round(ry * 300), r: 0.7 + (i % 3) * 0.4, o: 0.35 + (i % 4) * 0.15 };
});

// Whitewashed houses framing the square: x, width, height, window count.
const HOUSES = [
  { x: -20, w: 250, h: 330, win: 3 },
  { x: 215, w: 170, h: 250, win: 2 },
  { x: 372, w: 130, h: 200, win: 1 },
  { x: 1230, w: 150, h: 230, win: 1 },
  { x: 1470, w: 200, h: 340, win: 2 },
];

/** A string of bulbs hanging between two points; each bulb gets its own slow glow delay. */
function bulbString(x1, y1, x2, y2, sag, count, seed) {
  const bulbs = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + 4 * sag * t * (1 - t);
    return { x, y, delay: ((i * 7 + seed * 3) % 11) * 0.45 };
  });
  return { path: `M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + 2 * sag} ${x2},${y2}`, bulbs };
}

const STRINGS = [
  bulbString(-20, 118, 560, 168, 70, 14, 1),
  bulbString(560, 168, 1180, 138, 80, 15, 2),
  bulbString(1180, 138, 1620, 96, 60, 11, 3),
  bulbString(-20, 250, 800, 290, 90, 19, 4),
  bulbString(800, 290, 1620, 228, 80, 19, 5),
];

const BULB_COLORS = ['#ffd27a', '#ffb347', '#ff9a56', '#fff0c2'];

export default function NightScene() {
  return (
    <svg
      className="night-scene"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060f26" />
          <stop offset="0.55" stopColor="#14264d" />
          <stop offset="1" stopColor="#5a3b4f" />
        </linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2a3c" />
          <stop offset="1" stopColor="#1a1426" />
        </linearGradient>
        <radialGradient id="horizon" cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor="#f2a35a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f2a35a" stopOpacity="0" />
        </radialGradient>
        <filter id="glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <rect width={W} height={H} fill="url(#sky)" />
      <rect width={W} height={H} fill="url(#horizon)" />
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
      ))}

      <path d="M0 470 L180 400 L340 440 L560 360 L760 430 L980 350 L1180 420 L1400 370 L1600 440 V760 H0Z" fill="#101a35" />
      <path d="M0 520 L220 470 L420 500 L700 440 L960 500 L1240 450 L1600 510 V760 H0Z" fill="#1b2446" />

      {HOUSES.map((h, i) => {
        const top = H - 110 - h.h;
        return (
          <g key={i}>
            <rect x={h.x} y={top} width={h.w} height={H - top} fill="#e9dcc8" />
            <rect x={h.x + h.w * 0.62} y={top} width={h.w * 0.38} height={H - top} fill="#c9b9a3" opacity="0.55" />
            {Array.from({ length: h.win }, (_, k) => (
              <g key={k}>
                <rect x={h.x + 24 + k * (h.w / h.win - 6)} y={top + 46 + (k % 2) * 36} width="26" height="40" rx="2" fill="#ffc46b" opacity="0.92" />
                <rect x={h.x + 21 + k * (h.w / h.win - 6)} y={top + 42 + (k % 2) * 36} width="32" height="5" fill="#2c4f8f" />
              </g>
            ))}
          </g>
        );
      })}

      {/* chapel with a blue dome and bell tower */}
      <g>
        <rect x="1290" y="420" width="170" height="230" fill="#efe4d3" />
        <path d="M1312 420 a63 63 0 0 1 126 0z" fill="#2563b3" />
        <rect x="1371" y="350" width="8" height="26" fill="#2563b3" />
        <rect x="1361" y="358" width="28" height="6" fill="#2563b3" />
        <rect x="1357" y="490" width="36" height="60" rx="18" fill="#ffc46b" opacity="0.9" />
      </g>

      <rect y="650" width={W} height="110" fill="url(#ground)" />
      <rect y="650" width={W} height="2" fill="#f2a35a" opacity="0.35" />

      {STRINGS.map((s, i) => (
        <g key={i}>
          <path d={s.path} fill="none" stroke="#1c2036" strokeWidth="2" />
          {s.bulbs.map((b, k) => (
            <g key={k} className="bulb" style={{ animationDelay: `${b.delay}s` }}>
              <circle cx={b.x} cy={b.y + 9} r="11" fill={BULB_COLORS[(k + i) % BULB_COLORS.length]} opacity="0.55" filter="url(#glow)" />
              <circle cx={b.x} cy={b.y + 9} r="5.5" fill={BULB_COLORS[(k + i) % BULB_COLORS.length]} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
