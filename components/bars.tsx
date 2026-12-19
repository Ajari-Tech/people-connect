/** Columns over time, starting at zero. The newest column is the strong blue one. Every value is printed, so nothing depends on hovering. */
export function Columns({ label, data, unit, plot }: { plot: number; label: string; data: { label: string; value: number }[]; unit: string }) {
  const high = Math.max(...data.map((d) => d.value));
  const last = data.length - 1;
  return (
    <table className="block w-full">
      <caption className="sr-only">{label}</caption>
      <thead className="sr-only"><tr><th scope="col">Month</th><th scope="col">{unit}</th></tr></thead>
      <tbody className="flex items-stretch gap-1 sm:gap-2" style={{ height: plot + 56 }}>
        {data.map((d, i) => (
          <tr key={d.label} className="flex min-w-0 flex-1 flex-col-reverse">
            <th scope="row" className={`flex justify-center whitespace-nowrap pt-2 text-xs ${i === last ? "font-semibold" : "font-normal text-ink-2"}`}>
              {/* Phones have room for every second month. */}
              <span className={(last - i) % 2 ? "max-sm:opacity-0" : undefined}>{d.label}</span>
            </th>
            <td className={`flex flex-1 flex-col items-center justify-end text-xs ${i === last ? "font-semibold" : "text-ink-2"}`}>
              {d.value}
              <span aria-hidden="true" className={`mt-1.5 w-full max-w-9 rounded-md ${i === last ? "bg-blue" : "bg-blue-soft"}`} style={{ height: `${(d.value / high) * plot}px` }} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** One line per name: who, bar, value. The `focus` row is the one the sentence above the chart talks about. `max` fixes the scale and shows the full track, for example 100 for percentages. */
export function BarRows({ label, data, max, focus }: { label: string; data: { name: string; note: string; value: number; text: string }[]; max?: number; focus: string }) {
  const high = max ?? Math.max(...data.map((d) => d.value));
  return (
    <ul aria-label={label} className="space-y-3">
      {data.map((d) => (
        <li key={d.name} className="grid grid-cols-[6.5rem_minmax(0,1fr)_2.75rem] items-center gap-3 sm:grid-cols-[8rem_minmax(0,1fr)_3rem] sm:gap-4">
          <span className="min-w-0"><span className={`block text-sm ${d.name === focus ? "font-semibold" : ""}`}>{d.name}</span><span className="block text-xs text-ink-2">{d.note}</span></span>
          <span aria-hidden="true" className={`h-3 rounded-full ${max ? "bg-subtle" : ""}`}><span className={`block h-full rounded-full ${d.name === focus ? "bg-blue" : "bg-blue-soft"}`} style={{ width: `${(d.value / high) * 100}%` }} /></span>
          <span className="text-right text-sm font-semibold tabular-nums">{d.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** One bar split into its parts, with a line for each part below. `compact` puts the lines in two columns. */
export function SplitBar({ label, data, compact = false }: { label: string; data: { name: string; value: number; text: string; color: string }[]; compact?: boolean }) {
  const total = data.reduce((n, d) => n + d.value, 0);
  return (
    <div>
      <div aria-hidden="true" className={`flex gap-0.5 overflow-hidden ${compact ? "h-3 rounded-full" : "h-5 rounded-lg"}`}>
        {data.map((d) => <span key={d.name} className={d.color} style={{ width: `${(d.value / total) * 100}%` }} />)}
      </div>
      <ul aria-label={label} className={compact ? "mt-4 grid grid-cols-2 gap-x-6 gap-y-2" : "mt-4"}>
        {data.map((d) => (
          <li key={d.name} className={`flex items-center ${compact ? "gap-2 text-[13px]" : "gap-3 py-3 text-sm"}`}>
            <span aria-hidden="true" className={`shrink-0 rounded-full ${compact ? "size-2.5" : "size-3"} ${d.color}`} />
            <span className="flex-1">{d.name}</span>
            <span className="font-semibold">{d.text}</span>
            {!compact && <span className="w-10 text-right text-ink-2 tabular-nums">{Math.round((d.value / total) * 100)}%</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
