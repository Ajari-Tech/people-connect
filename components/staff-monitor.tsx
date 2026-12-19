"use client";

import { useState } from "react";
import { DetailHeader, detailCard, Facts, ListCard, RequestRow, staffWhen, statusBadge, twoColumns, useDetailScroll } from "@/components/request-parts";
import { Button, ButtonLink, chipClass, Note } from "@/components/ui";
import { leads, type StaffStatus } from "@/lib/data";

/** A staff request that someone else decides. Leave and overtime both use this shape. */
export type Tracked = {
  id: string; name: string; team: string; request: string; dates: string;
  lead: string; status: StaffStatus; submitted: string; decided?: string; reminded?: string;
};
export type MonitorItem = Tracked & { facts: [label: string, value: string][]; outcome: { title: string; note: string } };

const filters: { value: StaffStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "waiting", label: "Waiting" },
  { value: "late", label: "Late" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
];

export type Step = { title: string; note: string; state: "done" | "now" | "next" };

function stepsFor(r: MonitorItem): Step[] {
  const lead = r.lead.split(" ")[0];
  const steps: Step[] = [{ title: "Submitted", note: r.submitted, state: "done" }];
  if (r.reminded) steps.push({ title: `Reminder sent to ${lead}`, note: r.reminded, state: "done" });
  if (r.status === "approved" || r.status === "declined") {
    steps.push({ title: `${statusBadge[r.status].label} by ${r.lead}`, note: r.decided ?? "", state: "done" });
    steps.push({ ...r.outcome, state: "done" });
  } else {
    steps.push({ title: `Waiting on ${r.lead}`, note: r.status === "late" ? "No decision for 2 working days" : "Within the 2-day limit", state: "now" });
    steps.push({ ...r.outcome, state: "next" });
  }
  return steps;
}

const dotTone = { done: "bg-success", now: "bg-focus", next: "bg-subtle" };

export function Progress({ steps }: { steps: Step[] }) {
  return (
    <section>
      <h3 className="text-sm font-semibold">Progress</h3>
      <ol className="mt-4 space-y-4">
        {steps.map((s) => (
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

type Handlers = { remind: (id: string) => void; reassign: (id: string, lead: string) => void };

function Actions({ request, remind, reassign }: { request: MonitorItem } & Handlers) {
  const [choosing, setChoosing] = useState(false);
  const lead = request.lead.split(" ")[0];
  const justReminded = request.reminded === "Just now";

  if (choosing) {
    return (
      <fieldset>
        <legend className="mb-2 text-[13px] text-ink-2">Who should decide instead of {lead}?</legend>
        <div className="space-y-2">
          {leads.filter((m) => m !== request.lead).map((m) => (
            <Button key={m} tone="secondary" onClick={() => { reassign(request.id, m); setChoosing(false); }} className="w-full">{m}</Button>
          ))}
          <button type="button" onClick={() => setChoosing(false)} className="min-h-11 w-full rounded-2xl text-sm font-medium text-ink-2 hover:text-ink">Cancel</button>
        </div>
      </fieldset>
    );
  }
  return (
    <div className="flex gap-2">
      <Button disabled={justReminded} onClick={() => remind(request.id)} className="flex-1 px-3">{justReminded ? "Reminder sent" : `Remind ${lead}`}</Button>
      <Button tone="secondary" onClick={() => setChoosing(true)} className="flex-1 px-3">Reassign</Button>
    </div>
  );
}

export function StaffMonitor({ title, noun, items, remind, reassign }: { title: string; noun: string; items: MonitorItem[] } & Handlers) {
  const [filter, setFilter] = useState<StaffStatus | "all">("all");
  const [selectedId, setSelectedId] = useState(items[0].id);
  const { ref, reveal } = useDetailScroll();
  const rows = filter === "all" ? items : items.filter((r) => r.status === filter);
  const request = rows.find((r) => r.id === selectedId) ?? rows[0];
  const open = request && (request.status === "waiting" || request.status === "late");

  return (
    <>
      <div className={twoColumns}>
        <ListCard
          title={title}
          headings={["Employee", "Request", "Decided by", "Status"]}
          filters={
            <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button key={f.value} type="button" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)} className={chipClass(filter === f.value)}>
                  {f.label} · {f.value === "all" ? items.length : items.filter((r) => r.status === f.value).length}
                </button>
              ))}
            </div>
          }
        >
          {rows.map((r) => <RequestRow key={r.id} selected={r.id === request?.id} onSelect={() => { setSelectedId(r.id); reveal(); }} row={rowOf(r)} />)}
          {rows.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-2">No requests with this status.</li>}
        </ListCard>

        {request && (
          <section ref={ref} aria-label={`Request from ${request.name}`} className={detailCard}>
            <DetailHeader name={request.name} note={`${request.team} · decided by ${request.lead}`} />
            <Facts items={request.facts} />
            <Progress steps={stepsFor(request)} />
            {open && <div className="mt-auto pt-2" aria-live="polite"><Actions key={request.id} request={request} remind={remind} reassign={reassign} /></div>}
          </section>
        )}
      </div>
      <Note>Only the direct lead can approve or decline staff {noun}. If they are away, reassign the request to another lead.</Note>
    </>
  );
}

const rowOf = (r: Tracked) => ({ name: r.name, team: r.team, request: r.request, dates: r.dates, third: r.lead, when: staffWhen(r), tone: statusBadge[r.status].tone, status: statusBadge[r.status].label });

const parts: { status: StaffStatus; label: string; color: string }[] = [
  { status: "approved", label: "Approved", color: "bg-success" },
  { status: "waiting", label: "Waiting", color: "bg-amber-mark" },
  { status: "late", label: "Late", color: "bg-danger" },
  { status: "declined", label: "Declined", color: "bg-neutral-mark" },
];

/** Short overview of staff requests, shown under the lead approvals. */
export function StaffSummary({ title, href, items }: { title: string; href: string; items: Tracked[] }) {
  const counted = parts.map((p) => ({ ...p, count: items.filter((r) => r.status === p.status).length })).filter((p) => p.count > 0);
  const next = items.find((r) => r.status === "late") ?? items.find((r) => r.status === "waiting");
  return (
    <section className="rounded-3xl bg-surface px-2 pb-2 pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-3">
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-0.5 text-xs text-ink-2">You can follow every step and send a reminder.</p>
        </div>
        <ButtonLink href={href} tone="secondary">Open monitor</ButtonLink>
      </div>
      <div aria-hidden="true" className="mx-3 mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full">
        {counted.map((p) => <span key={p.status} className={p.color} style={{ flexGrow: p.count }} />)}
      </div>
      <ul className="mx-3 my-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-2">
        {counted.map((p) => <li key={p.status} className="flex items-center gap-2"><span aria-hidden="true" className={`size-2 rounded-full ${p.color}`} />{p.label} <strong className="font-semibold text-ink">{p.count}</strong></li>)}
      </ul>
      {next && <ul className="rounded-xl bg-chip"><RequestRow row={rowOf(next)} /></ul>}
    </section>
  );
}
