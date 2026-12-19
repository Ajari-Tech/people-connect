"use client";

import { useRef, type ReactNode } from "react";
import { Avatar, Badge, Button, type BadgeTone } from "@/components/ui";
import type { StaffStatus } from "@/lib/data";

export const statusBadge: Record<StaffStatus, { tone: BadgeTone; label: string }> = {
  waiting: { tone: "warning", label: "Waiting" },
  late: { tone: "danger", label: "Late · 2 days" },
  approved: { tone: "success", label: "Approved" },
  declined: { tone: "neutral", label: "Declined" },
};

export const staffWhen = (r: { submitted: string; decided?: string }) => r.decided ?? `Asked ${r.submitted.split(" · ")[0].replace("Today", "today")}`;

const columns = "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 md:grid-cols-[1.32fr_1.3fr_0.88fr_108px]";

export function ListCard({ title, filters, headings, children }: { title: string; filters?: ReactNode; headings: string[]; children: ReactNode }) {
  return (
    <section className="rounded-3xl bg-surface px-2 pb-2 pt-5">
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-3 px-3">
        <h2 className="font-semibold">{title}</h2>
        {filters}
      </div>
      <div aria-hidden="true" className={`${columns} px-3 pb-3 pt-6 text-xs font-medium uppercase tracking-wide text-ink-2 max-md:hidden`}>
        {headings.map((h) => <span key={h}>{h}</span>)}
      </div>
      <ul className="max-md:mt-5">{children}</ul>
    </section>
  );
}

export type Row = { name: string; team: string; request: string; dates: string; third: string; when: string; tone: BadgeTone; status: string };

export function RequestRow({ row, selected, onSelect }: { row: Row; selected?: boolean; onSelect?: () => void }) {
  const cells = (
    <>
      <span className="flex min-w-0 items-center gap-3">
        <Avatar name={row.name} />
        <span className="min-w-0"><span className="block truncate text-sm font-medium">{row.name}</span><span className="block truncate text-xs text-ink-2">{row.team}</span></span>
      </span>
      <span className="text-sm max-md:col-span-2 max-md:row-start-2 max-md:pl-12"><span className="block">{row.request}</span><span className="block text-xs text-ink-2">{row.dates}</span></span>
      <span className="text-sm max-md:hidden"><span className="block">{row.third}</span><span className="block text-xs text-ink-2">{row.when}</span></span>
      <span className="self-center"><Badge tone={row.tone}>{row.status}</Badge></span>
    </>
  );
  const box = `${columns} w-full items-center rounded-xl px-3 py-4 text-left`;
  return (
    <li>
      {onSelect
        ? <button type="button" aria-pressed={selected} onClick={onSelect} className={`${box} transition-colors -outline-offset-2 ${selected ? "bg-chip" : "hover:bg-chip/60"}`}>{cells}</button>
        : <div className={box}>{cells}</div>}
    </li>
  );
}

/** Scrolls to the detail card after a choice, but only where it sits below the list. */
export function useDetailScroll() {
  const ref = useRef<HTMLElement>(null);
  const reveal = () => {
    if (window.matchMedia("(width < 80rem)").matches) requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  return { ref, reveal };
}

export function DetailHeader({ name, note }: { name: string; note: string }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={name} className="size-10 text-sm" />
      <div className="min-w-0"><h2 className="truncate text-sm font-medium">{name}</h2><p className="text-xs text-ink-2">{note}</p></div>
    </div>
  );
}

export function Facts({ items }: { items: [label: string, value: string][] }) {
  return (
    <dl className="space-y-3 rounded-2xl bg-subtle p-4 text-[13px]">
      {items.map(([label, value]) => <div key={label} className="flex justify-between gap-4"><dt className="text-ink-2">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>)}
    </dl>
  );
}

export const detailCard = "flex scroll-mt-4 flex-col gap-5 rounded-3xl bg-surface p-6";
export const twoColumns = "grid grid-cols-1 gap-5 min-[80rem]:grid-cols-[minmax(0,1fr)_320px] min-[85rem]:grid-cols-[minmax(0,1fr)_360px]";

export function Reason({ children }: { children: ReactNode }) {
  return <div className="text-sm"><h3 className="text-[13px] text-ink-2">Reason</h3><p className="mt-1 font-medium">{children}</p></div>;
}

type Decision = "approved" | "declined";

/** Approve or decline, then a short confirmation with undo. Pinned to the bottom of the detail card. */
export function DecisionBar({ decision, what, onDecide, onNext }: { decision?: Decision; what: string; onDecide: (d: Decision | undefined) => void; onNext?: () => void }) {
  return (
    <div className="mt-auto pt-2" aria-live="polite">
      {decision ? (
        <>
          <p className="mb-3 flex items-center justify-between gap-3 text-[13px] text-ink-2">
            You {decision} {what}.
            <Badge tone={statusBadge[decision].tone}>{statusBadge[decision].label}</Badge>
          </p>
          <div className="flex gap-2">
            {onNext && <Button onClick={onNext} className="flex-1">Next request</Button>}
            <Button tone="secondary" onClick={() => onDecide(undefined)} className="flex-1">Undo</Button>
          </div>
        </>
      ) : (
        <div className="flex gap-2">
          <Button onClick={() => onDecide("approved")} className="flex-1">Approve</Button>
          <Button tone="secondary" onClick={() => onDecide("declined")} className="flex-1">Decline</Button>
        </div>
      )}
    </div>
  );
}
