"use client";

import { useState } from "react";
import { DetailHeader, detailCard, Facts, ListCard, RequestRow, staffWhen, statusBadge, twoColumns, useDetailScroll } from "@/components/leave-parts";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { leaveLabel, managerRequests, type AwayKind, type ManagerRequest, type StaffStatus } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";

const awayTone: Record<AwayKind, { label: string; color: string }> = {
  this: { label: "This request", color: "bg-blue" },
  approved: { label: "Approved", color: "bg-blue-soft" },
  waiting: { label: "Waiting", color: "bg-amber-mark" },
};

function TeamCalendar({ request }: { request: ManagerRequest }) {
  const kinds = (Object.keys(awayTone) as AwayKind[]).filter((k) => request.away.some((a) => a.kind === k));
  return (
    <section>
      <h3 className="text-sm font-semibold">Who else is away that week</h3>
      <div aria-hidden="true" className="mt-3 grid grid-cols-[64px_repeat(5,1fr)] text-center text-xs text-ink-2">
        <span />
        {request.week.map((d) => <span key={d}>{d.split(" ").map((part) => <span key={part} className="block">{part}</span>)}</span>)}
      </div>
      <ul className="mt-2 space-y-2">
        {request.away.map((a) => (
          <li key={a.name} className="grid grid-cols-[64px_1fr] items-center text-[13px] font-medium">
            {a.name}
            <span className="grid h-6 grid-cols-5 rounded-lg bg-subtle py-1">
              <span className={`mx-0.5 rounded-md ${awayTone[a.kind].color}`} style={{ gridColumn: `${a.from + 1} / span ${a.length}` }}>
                <span className="sr-only">away {request.week[a.from]} to {request.week[a.from + a.length - 1]}, {awayTone[a.kind].label.toLowerCase()}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <ul aria-hidden="true" className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
        {kinds.map((k) => <li key={k} className="flex items-center gap-2"><span className={`size-2 rounded-full ${awayTone[k].color}`} />{awayTone[k].label}</li>)}
      </ul>
      {request.away.length === 1 && <p className="mt-2 text-[13px] text-ink-2">No one else is away that week.</p>}
    </section>
  );
}

function StaffSummary() {
  const { staff } = useLeave();
  const parts: { status: StaffStatus; color: string }[] = [
    { status: "approved", color: "bg-success" },
    { status: "waiting", color: "bg-amber-mark" },
    { status: "late", color: "bg-danger" },
    { status: "declined", color: "bg-neutral-mark" },
  ];
  const counted = parts
    .map((p) => ({ ...p, label: p.status[0].toUpperCase() + p.status.slice(1), count: staff.filter((r) => r.status === p.status).length }))
    .filter((p) => p.count > 0);
  const next = staff.find((r) => r.status === "late") ?? staff.find((r) => r.status === "waiting");
  return (
    <section className="rounded-3xl bg-surface px-2 pb-2 pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-3">
        <div>
          <h2 className="font-semibold">Staff leave, decided by their managers</h2>
          <p className="mt-0.5 text-xs text-ink-2">You can follow every step and send a reminder.</p>
        </div>
        <ButtonLink href="/leave/monitor" tone="secondary">Open monitor</ButtonLink>
      </div>
      <div aria-hidden="true" className="mx-3 mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full">
        {counted.map((p) => <span key={p.status} className={p.color} style={{ flexGrow: p.count }} />)}
      </div>
      <ul className="mx-3 my-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-2">
        {counted.map((p) => <li key={p.status} className="flex items-center gap-2"><span aria-hidden="true" className={`size-2 rounded-full ${p.color}`} />{p.label} <strong className="font-semibold text-ink">{p.count}</strong></li>)}
      </ul>
      {next && (
        <ul className="rounded-xl bg-subtle">
          <RequestRow row={{ name: next.name, team: next.team, request: leaveLabel(next), dates: next.dates, third: next.manager, when: staffWhen(next), tone: statusBadge[next.status].tone, status: statusBadge[next.status].label }} />
        </ul>
      )}
    </section>
  );
}

export function LeaveApprovals() {
  const { decisions, decide, waitingCount } = useLeave();
  const [selectedId, setSelectedId] = useState(() => (managerRequests.find((r) => !decisions[r.id]) ?? managerRequests[0]).id);
  const { ref, reveal } = useDetailScroll();
  const request = managerRequests.find((r) => r.id === selectedId) ?? managerRequests[0];
  const decision = decisions[request.id];
  const next = managerRequests.find((r) => r.id !== request.id && !decisions[r.id]);
  const firstName = request.name.split(" ")[0];

  return (
    <div className={twoColumns}>
      <div className="flex min-w-0 flex-col gap-5">
        <ListCard title={waitingCount ? "Managers waiting for you" : "All caught up"} headings={["Manager", "Request", "Asked", "Status"]}>
          {managerRequests.map((r) => {
            const done = decisions[r.id];
            return (
              <RequestRow
                key={r.id}
                selected={r.id === request.id}
                onSelect={() => { setSelectedId(r.id); reveal(); }}
                row={{ name: r.name, team: `${r.team} · leads ${r.reports}`, request: leaveLabel(r), dates: r.dates, third: r.asked, when: done ? "Decided today" : r.wait, tone: done ? statusBadge[done].tone : "warning", status: done ? statusBadge[done].label : "To approve" }}
              />
            );
          })}
        </ListCard>
        <StaffSummary />
      </div>

      <section ref={ref} aria-label={`Request from ${request.name}`} className={detailCard}>
        <DetailHeader name={request.name} note={`${request.team} · leads ${request.reports} people`} />
        <Facts items={[["Leave", `${request.type} · ${request.days} days`], ["Dates", `${request.dates}, 2026`], [request.balance.includes("→") ? "Balance if approved" : "Annual balance", request.balance]]} />
        <div className="text-sm"><h3 className="text-[13px] text-ink-2">Reason</h3><p className="mt-1 font-medium">{request.reason}</p></div>
        <TeamCalendar request={request} />
        <div className="mt-auto pt-2" aria-live="polite">
          {decision ? (
            <>
              <p className="mb-3 flex items-center justify-between gap-3 text-[13px] text-ink-2">
                {decision === "approved" ? `You approved ${firstName}’s leave.` : `You declined ${firstName}’s leave.`}
                <Badge tone={statusBadge[decision].tone}>{statusBadge[decision].label}</Badge>
              </p>
              <div className="flex gap-2">
                {next && <Button onClick={() => setSelectedId(next.id)} className="flex-1">Next request</Button>}
                <Button tone="secondary" onClick={() => decide(request.id, undefined)} className="flex-1">Undo</Button>
              </div>
            </>
          ) : (
            <div className="flex gap-2">
              <Button onClick={() => decide(request.id, "approved")} className="flex-1">Approve</Button>
              <Button tone="secondary" onClick={() => decide(request.id, "declined")} className="flex-1">Decline</Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
