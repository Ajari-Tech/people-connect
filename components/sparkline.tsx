import { smoothPath, type Point } from "@/lib/chart";

const W = 112;
const H = 44;
const frame = { width: W, height: H, viewBox: `0 0 ${W} ${H}`, "aria-hidden": true, className: "shrink-0" } as const;

/** Small decorative charts for the stat cards. The number beside them carries the meaning. */
export function SparkLine({ data }: { data: number[] }) {
  const low = Math.min(...data);
  const span = Math.max(...data) - low || 1;
  const points = data.map((v, i): Point => [2 + (i * (W - 10)) / (data.length - 1), H - 6 - ((v - low) / span) * (H - 14)]);
  const [x, y] = points[points.length - 1];
  return (
    <svg {...frame}>
      <path d={smoothPath(points)} fill="none" stroke="var(--color-blue)" strokeWidth="2" strokeLinecap="round" />
      <circle cx={x} cy={y} r="5" fill="var(--color-blue)" stroke="var(--color-surface)" strokeWidth="2" />
    </svg>
  );
}

export function SparkBars({ data }: { data: number[] }) {
  const high = Math.max(...data);
  const step = (W - 8) / (data.length - 1);
  return (
    <svg {...frame}>
      {data.map((v, i) => {
        const h = Math.max(4, (v / high) * (H - 2));
        return <path key={i} d={`M${i * step} ${H}v${3 - h}q0-3 3-3h2q3 0 3 3v${h - 3}z`} fill={i === data.length - 1 ? "var(--color-blue)" : "var(--color-blue-soft)"} />;
      })}
    </svg>
  );
}

export function SparkSegments({ value, total }: { value: number; total: number }) {
  const width = (W - 2 * (total - 1)) / total;
  return (
    <svg {...frame}>
      {Array.from({ length: total }, (_, i) => (
        <rect key={i} x={i * (width + 2)} y={H - 20} width={width} height="20" rx="2" fill={i < value ? "var(--color-blue)" : "var(--color-blue-soft)"} />
      ))}
    </svg>
  );
}
