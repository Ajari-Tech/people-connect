"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { DetailHeader, detailCard, Facts, ListCard, RequestRow, staffWhen, statusBadge, twoColumns, useDetailScroll } from "@/components/leave-parts";
import { Button } from "@/components/ui";
import { leaveLabel, managers, type StaffRequest, type StaffStatus } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";

const filters: { value: StaffStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "waiting", label: "Waiting" },
  { value: "late", label: "Late" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
];

type Step = { title: string; note: string; state: "done" | "now" | "next" };

function stepsFor(r: StaffRequest): Step[] {
  const manager = r.manager.split(" ")[0];
  const steps: Step[] = [{ title: "Submitted", note: r.submitted, state: "done" }];
  if (r.reminded) steps.push({ title: `Reminder sent to ${manager}`, note: r.reminded, state: "done" });
  if (r.status === "approved" || r.status === "declined") {
    steps.push({ title: `${statusBadge[r.status].label} by ${r.manager}`, note: r.decided ?? "", state: "done" });
    steps.push({ title: r.status === "approved" ? "Balance updated" : "Balance unchanged", note: r.balance, state: "done" });
  } else {
    steps.push({ title: `Waiting on ${r.manager}`, note: r.status === "late" ? "No decision for 2 working days" : "Within the 2-day limit", state: "now" });
    steps.push({ title: "Balance updates", note: `After ${manager} decides.`, state: "next" });
  }
  return steps;
}

const dotTone = { done: "bg-success", now: "bg-focus", next: "bg-subtle" };

function Progress({ request }: { request: StaffRequest }) {
  return (
    <section>
      <h3 className="text-sm font-semibold">Progress</h3>
      <ol className="mt-4 space-y-4">
        {stepsFor(request).map((s) => (
          <li key={s.title} aria-current={s.state === "now" ? "step" : undefined} className="flex gap-3">
            <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full ${dotTone[s.state]}`}>
              {s.state === "done"
                ? <svg width="12" height="10" viewBox="0 0 12 10"><path d="m2 5 2.800 2.800L10 2" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                : <span className={`size-2 rounded-full ${s.state === "now" ? "bg-surface" : "bg-neutral-mark"}`} />}
            </span>
            <span className="text-sm"><span className="block font-medium">{s.title}</span><span className="block text-xs text-ink-2">{s.note}</span></span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Actions({ request }: { request: StaffRequest }) {
  const { remind, reassign } = useLeave();
  const [choosing, setChoosing] = useState(false);
  const manager = request.manager.split(" ")[0];
  const justReminded = request.reminded === "Just now";

  if (choosing) {
    return (
      <fieldset>
        <legend className="mb-2 text-[13px] text-ink-2">Who should decide instead of {manager}?</legend>
        <div className="space-y-2">
          {managers.filter((m) => m !== request.manager).map((m) => (
            <Button key={m} tone="secondary" onClick={() => { reassign(request.id, m); setChoosing(false); }} className="w-full">{m}</Button>
          ))}
          <button type="button" onClick={() => setChoosing(false)} className="min-h-11 w-full rounded-2xl text-sm font-medium text-ink-2 hover:text-ink">Cancel</button>
        </div>
      </fieldset>
    );
  }
  return (
    <div className="flex gap-2">
      <Button disabled={justReminded} onClick={() => remind(request.id)} className="flex-1 px-3">{justReminded ? "Reminder sent" : `Remind ${manager}`}</Button>
      <Button tone="secondary" onClick={() => setChoosing(true)} className="flex-1 px-3">Reassign</Button>
    </div>
  );
}

export function LeaveMonitor() {
  const { staff } = useLeave();
  const [filter, setFilter] = useState<StaffStatus | "all">("all");
  const [selectedId, setSelectedId] = useState(staff[0].id);
  const { ref, reveal } = useDetailScroll();
  const rows = filter === "all" ? staff : staff.filter((r) => r.status === filter);
  const request = rows.find((r) => r.id === selectedId) ?? rows[0];
  const open = request && (request.status === "waiting" || request.status === "late");

  return (
    <>
      <div className={twoColumns}>
        <ListCard
          title="Staff requests"
          headings={["Employee", "Request", "Decided by", "Status"]}
          filters={
            <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button key={f.value} type="button" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)} className={`min-h-10 rounded-full px-4 text-[13px] font-medium transition-colors ${filter === f.value ? "bg-brand text-white" : "bg-subtle text-ink-2 hover:bg-tonal"}`}>
                  {f.label} · {f.value === "all" ? staff.length : staff.filter((r) => r.status === f.value).length}
                </button>
              ))}
            </div>
          }
        >
          {rows.map((r) => (
            <RequestRow
              key={r.id}
              selected={r.id === request?.id}
              onSelect={() => { setSelectedId(r.id); reveal(); }}
              row={{ name: r.name, team: r.team, request: leaveLabel(r), dates: r.dates, third: r.manager, when: staffWhen(r), tone: statusBadge[r.status].tone, status: statusBadge[r.status].label }}
            />
          ))}
          {rows.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-2">No requests with this status.</li>}
        </ListCard>

        {request && (
          <section ref={ref} aria-label={`Request from ${request.name}`} className={detailCard}>
            <DetailHeader name={request.name} note={`${request.team} · decided by ${request.manager}`} />
            <Facts items={[["Leave", `${request.type} · ${request.days} ${request.days === 1 ? "day" : "days"}`], ["Dates", `${request.dates}, 2026`], [open && request.balance.includes("→") ? "Balance if approved" : "Annual balance", request.balance]]} />
            <Progress request={request} />
            {open && <div className="mt-auto pt-2" aria-live="polite"><Actions key={request.id} request={request} /></div>}
          </section>
        )}
      </div>
      <p className="flex items-center gap-3 rounded-2xl bg-info-subtle px-4 py-3 text-[13px]">
        <Icon name="info" size={20} />
        Only the direct manager can approve or decline staff leave. If they are away, reassign the request to another manager.
      </p>
    </>
  );
}
