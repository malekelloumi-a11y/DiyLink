type Point = { label: string; value: number };

export function ResultsChart({
  points,
  referenceMin,
  referenceMax,
  ariaLabel,
}: {
  points: Point[];
  referenceMin: number;
  referenceMax: number;
  ariaLabel: string;
}) {
  const width = 732;
  const height = 170;
  if (points.length === 0) return null;

  const values = points.map((p) => p.value);
  const min = Math.min(referenceMin, ...values) * 0.95;
  const max = Math.max(referenceMax, ...values) * 1.05;

  const x = (i: number) =>
    points.length === 1 ? width / 2 : 22 + i * ((width - 44) / (points.length - 1));
  const y = (v: number) => height - ((v - min) / (max - min)) * height;

  const bandTop = y(Math.min(referenceMax, max));
  const bandBottom = y(Math.max(referenceMin, min));
  const coords = points.map((p, i) => [x(i), Math.max(6, y(p.value))] as const);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label={ariaLabel}>
      <rect x={0} y={bandTop} width={width} height={Math.max(0, bandBottom - bandTop)} fill="#dce3b4" opacity={0.75} />
      <polyline
        points={coords.map((c) => c.join(',')).join(' ')}
        fill="none"
        stroke="#ea6a24"
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {coords.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={4.5} fill="#ea6a24">
          <title>
            {points[i].label} : {points[i].value}
          </title>
        </circle>
      ))}
    </svg>
  );
}
