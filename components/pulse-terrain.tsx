const W = 390;
const H = 170;
const RIDGES = 5;

/**
 * The person's own pulse recording, cut into equal pieces and stacked as ridges, back to front.
 * It is decoration made from real data: nothing here is a measurement to read. It takes the colour
 * of whatever it sits in, so it follows the number's band.
 */
export function PulseTerrain({ samples, className = "" }: { samples: number[]; className?: string }) {
  const per = Math.floor(samples.length / RIDGES);
  if (per < 12) return null;
  const ridges = Array.from({ length: RIDGES }, (_, k) => {
    const slice = samples.slice(k * per, (k + 1) * per);
    const lo = Math.min(...slice);
    const span = Math.max(...slice) - lo || 1;
    const base = 62 + k * 24;
    const lift = 34 + k * 5;
    const pts = slice.map((v, i) => [(i / (slice.length - 1)) * W, base - ((v - lo) / span) * lift] as const);
    // Curve through the midpoints so the ridge reads as land, not as a chart.
    let line = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      line += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    line += ` L${W} ${pts[pts.length - 1][1].toFixed(1)}`;
    return { line, area: `${line} L${W} ${H} L0 ${H} Z`, depth: k / (RIDGES - 1) };
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" data-pulse-terrain className={`pulse-terrain ${className}`}>
      {ridges.map((ridge, k) => (
        <g key={k}>
          <path d={ridge.area} fill="currentColor" opacity={0.035 + ridge.depth * 0.05} />
          <path d={ridge.line} fill="none" stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke" opacity={0.16 + ridge.depth * 0.5} />
        </g>
      ))}
    </svg>
  );
}
