"use client";

import { useState } from "react";
import { DecisionBar, DetailHeader, detailCard, Facts, ListCard, Reason, RequestRow, statusBadge, twoColumns, useDetailScroll } from "@/components/request-parts";
import { StaffSummary } from "@/components/staff-monitor";
import { leaveLabel, leadRequests, type AwayKind, type LeadRequest } from "@/lib/data";
import { directReports } from "@/lib/people";
import { useLeave } from "@/lib/leave-store";

const awayTone: Record<AwayKind, { label: string; color: string }> = {
  this: { label: "This request", color: "bg-blue" },
  approved: { label: "Approved", color: "bg-blue-soft" },
  waiting: { label: "Waiting", color: "bg-amber-mark" },
};

function TeamCalendar({ request }: { request: LeadRequest }) {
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

export function LeaveApprovals() {
  const { decisions, decide, waitingCount, staff } = useLeave();
  const [selectedId, setSelectedId] = useState(() => (leadRequests.find((r) => !decisions[r.id]) ?? leadRequests[0]).id);
  const { ref, reveal } = useDetailScroll();
  const request = leadRequests.find((r) => r.id === selectedId) ?? leadRequests[0];
  const decision = decisions[request.id];
  const next = leadRequests.find((r) => r.id !== request.id && !decisions[r.id]);
  const firstName = request.name.split(" ")[0];

  return (
    <div className={twoColumns}>
      <div className="flex min-w-0 flex-col gap-5">
        <ListCard title={waitingCount ? "Leads waiting for you" : "All caught up"} headings={["Lead", "Request", "Asked", "Status"]}>
          {leadRequests.map((r) => {
            const done = decisions[r.id];
            return (
              <RequestRow
                key={r.id}
                selected={r.id === request.id}
                onSelect={() => { setSelectedId(r.id); reveal(); }}
                row={{ name: r.name, team: `${r.team} · leads ${directReports(r.name)}`, request: leaveLabel(r), dates: r.dates, third: r.asked, when: done ? "Decided today" : r.wait, tone: done ? statusBadge[done].tone : "warning", status: done ? statusBadge[done].label : "To approve" }}
              />
            );
          })}
        </ListCard>
        <StaffSummary title="Staff leave, decided by their leads" href="/leave/monitor" items={staff.map((r) => ({ ...r, request: leaveLabel(r) }))} />
      </div>

      <section ref={ref} aria-label={`Request from ${request.name}`} className={detailCard}>
        <DetailHeader name={request.name} note={`${request.team} · leads ${directReports(request.name)} people`} />
        <Facts items={[["Leave", `${request.type} · ${request.days} days`], ["Dates", `${request.dates}, 2026`], [request.balance.includes("→") ? "Balance if approved" : "Annual balance", request.balance]]} />
        <Reason>{request.reason}</Reason>
        <TeamCalendar request={request} />
        <DecisionBar decision={decision} what={`${firstName}’s leave`} onDecide={(d) => decide(request.id, d)} onNext={next && (() => setSelectedId(next.id))} />
      </section>
    </div>
  );
}
