/** The string of festival flags hung across the square; each flag uses an event category's color. */
const FLAG_COLORS = ['var(--cat-music)', 'var(--cat-food)', 'var(--cat-traditional)', 'var(--cat-cultural)', 'var(--cat-other)'];
const FLAG_W = 26;
const GAP = 8;
const PATTERN_W = FLAG_COLORS.length * (FLAG_W + GAP);

export default function Bunting() {
  return (
    <svg className="bunting" width="100%" height="24" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="bunting-flags" width={PATTERN_W} height="24" patternUnits="userSpaceOnUse">
          {FLAG_COLORS.map((color, i) => {
            const x = i * (FLAG_W + GAP) + GAP / 2;
            return <polygon key={color} points={`${x},3 ${x + FLAG_W},3 ${x + FLAG_W / 2},21`} fill={color} />;
          })}
        </pattern>
      </defs>
      <line x1="0" y1="3" x2="100%" y2="3" className="bunting__string" />
      <rect x="0" y="0" width="100%" height="24" fill="url(#bunting-flags)" />
    </svg>
  );
}
