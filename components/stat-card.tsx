import type { IconName } from "@/components/icon";
import { IconChip } from "@/components/ui";

export function StatCard({ label, value, note, trend, icon }: { label: string; value: number | string; note: string; trend?: boolean; icon: IconName }) {
  return (
    <li className="rounded-3xl bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-2">{label}</p>
        <IconChip name={icon} />
      </div>
      <p className="mt-3 text-[30px] font-bold leading-none tracking-tight">{typeof value === "number" ? value.toLocaleString("en-US") : value}</p>
      <p className={`mt-3 flex items-center gap-1.5 text-[13px] ${trend ? "font-medium text-success" : "text-ink-2"}`}>
        {trend && <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M4 2h6v6" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" /></svg>}
        {note}
      </p>
    </li>
  );
}
