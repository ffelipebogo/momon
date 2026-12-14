export function WeightChart({
  points,
}: {
  points: { recordedAt: string; kilograms: number }[];
}) {
  if (points.length === 0) return null;

  const width = 320;
  const height = 140;
  const padX = 16;
  const padY = 16;
  const times = points.map((point) => new Date(point.recordedAt).getTime());
  const values = points.map((point) => point.kilograms);
  const minTime = Math.min(...times);
  const maxTime = Math.max(...times);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const timeSpan = maxTime - minTime || 1;
  const valuePad = (maxValue - minValue || 1) * 0.2;
  const yMin = minValue - valuePad;
  const yMax = maxValue + valuePad;

  const coords = points.map((point) => {
    const elapsed = new Date(point.recordedAt).getTime() - minTime;
    const x = minTime === maxTime ? width / 2 : padX + (elapsed / timeSpan) * (width - padX * 2);
    const y = padY + ((yMax - point.kilograms) / (yMax - yMin)) * (height - padY * 2);
    return { x, y };
  });
  const line = coords.map((point) => `${point.x},${point.y}`).join(" ");

  const label = `Gráfico com ${points.length} ${points.length === 1 ? "registro" : "registros"} de peso. A lista tem os valores.`;

  return (
    <svg role="img" aria-labelledby="grafico-peso" viewBox={`0 0 ${width} ${height}`} className="h-36 w-full text-primary">
      <title id="grafico-peso">{label}</title>
      {coords.length > 1 ? (
        <polyline
          points={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ) : null}
      {coords.map((point, index) => (
        <circle
          key={`${points[index]?.recordedAt ?? index}-${index}`}
          cx={point.x}
          cy={point.y}
          r="3.5"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
