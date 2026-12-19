"use client";

import { useState } from "react";
import { canChange, ChangeRecord } from "@/components/change-record";
import type { IconName } from "@/components/icon";
import { DetailHeader, detailCard, Facts, ListCard, RequestRow, twoColumns, useDetailScroll } from "@/components/request-parts";
import { Button, ButtonLink, IconChip, type BadgeTone } from "@/components/ui";
import { bucketOf, countsFor, entryFor, fullDay, hoursOf, LATE_AFTER, leaveLog, peopleOn, today, type Bucket, type DayStatus, type Entry } from "@/lib/attendance";
import { days } from "@/lib/data";
import { useWork } from "@/lib/work-store";

export const dayBadge: Record<DayStatus, BadgeTone> = { "On time": "success", Late: "warning", Absent: "danger", "On leave": "info", "Not clocked in": "danger" };
const PER_PAGE = 10;

/** What needs attention comes first, in the cards and in the list. */
const groups: { status: Bucket; label: string; icon: IconName; color: string }[] = [
  { status: "Absent", label: "Not here", icon: "alert", color: "bg-danger-mark" },
  { status: "Late", label: "Late", icon: "clock", color: "bg-amber-mark" },
  { status: "On leave", label: "On leave", icon: "calendar-off", color: "bg-blue-soft" },
  { status: "On time", label: "On time", icon: "user-check", color: "bg-success-mark" },
];
const rank = (status: DayStatus) => groups.findIndex((g) => g.status === bucketOf(status));
const colorOf = (status: DayStatus) => groups[rank(status)].color;

function History({ name, day }: { name: string; day: number }) {
  const { marks, resolved } = useWork();
  const record = days.map((label, i) => ({ label, status: peopleOn(i).some((p) => p.name === name) ? entryFor(name, i, marks, resolved).status : null }));
  return (
    <section>
      <h3 className="text-sm font-semibold">Last 10 working days</h3>
      <ol className="mt-3 grid grid-cols-10 gap-1">
        {record.map((r, i) => (
          <li key={r.label} className="text-center">
            <span title={`${r.label} Jul: ${r.status ?? "Not joined yet"}`} className={`block h-7 rounded-lg ${r.status ? colorOf(r.status) : "bg-subtle"}`} />
            <span aria-hidden="true" className={`mt-1 block text-xs ${i === day ? "font-semibold" : "text-ink-2"}`}>{r.label.split(" ")[1]}</span>
            <span className="sr-only">{r.label} July: {r.status ?? "Not joined yet"}</span>
          </li>
        ))}
      </ol>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">
        {[...groups].reverse().map((g) => ({ ...g, count: record.filter((r) => r.status && bucketOf(r.status) === g.status).length })).filter((g) => g.count).map((g) => (
          <li key={g.status} className="flex items-center gap-2"><span aria-hidden="true" className={`size-2 rounded-full ${g.color}`} />{g.label} <strong className="font-semibold text-ink">{g.count}</strong></li>
        ))}
      </ul>
    </section>
  );
}

const minutesLate = (time: string) => {
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  return minutes(time) - minutes(LATE_AFTER);
};
const arrowButton = "grid size-11 place-items-center rounded-2xl enabled:hover:bg-tonal disabled:opacity-40";

export function AttendanceDaily() {
  const { marks, resolved, issues, employees, monthLocked } = useWork();
  const [day, setDay] = useState(today);
  const [group, setGroup] = useState<Bucket | null>(null);
  const [page, setPage] = useState(0);
  const [selectedName, setSelectedName] = useState("");
  const [changing, setChanging] = useState(false);
  const { ref, reveal } = useDetailScroll();

  const counts = countsFor(day, marks, resolved);
  const people = peopleOn(day).map((p) => ({ ...p, entry: entryFor(p.name, day, marks, resolved) })).sort((a, b) => rank(a.entry.status) - rank(b.entry.status));
  const found = group ? people.filter((p) => bucketOf(p.entry.status) === group) : people;
  const shown = found.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const person = shown.find((p) => p.name === selectedName) ?? shown[0];
  const goTo = (next: number) => { setDay(next); setPage(0); };
  const issueOf = (name: string) => issues.find((x) => x.name === name && x.day === day);
  const isOpen = (id: string) => !monthLocked && !resolved.includes(id) && !issues.find((x) => x.id === id)?.decided;

  const outOf = (e: Entry) => (e.in ? e.out ?? (day === today ? "Not yet" : "Missing") : "—");
  const hours = (e: Entry) => hoursOf(e) ?? (e.in && day === today ? "Working now" : "");
  const inNote = (name: string, e: Entry) => {
    if (e.status === "Late" && e.in) return `${minutesLate(e.in)} min after ${LATE_AFTER}`;
    if (e.status === "On leave") { const type = leaveLog.find((l) => l.name === name && day >= l.from && day <= l.to)?.type; return type ? `${type} leave` : ""; }
    return e.in ? "" : issueOf(name)?.issue.replace("Absent, no", "No") ?? "";
  };
  const inText = (e: Entry) => e.in ?? (e.status === "On leave" ? "On leave" : "No clock-in");

  const issue = person && issueOf(person.name);
  const lead = person && employees.find((e) => e.name === person.name)?.lead;
  const profile = person && employees.find((e) => e.name === person.name)?.id;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div aria-live="polite">
          <h2 className="text-lg font-semibold tracking-tight">{fullDay(day)}</h2>
          <p className="mt-0.5 text-sm text-ink-2">{counts["On time"] + counts.Late} of {people.length} people clocked in</p>
        </div>
        <div className="flex items-center rounded-2xl bg-surface">
          <button type="button" aria-label="Previous working day" disabled={day === 0} onClick={() => goTo(day - 1)} className={arrowButton}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m10 12-4-4 4-4" stroke="var(--color-blue)" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
          <span className="min-w-20 text-center text-sm font-medium">{day === today ? "Today" : `${days[day]} Jul`}</span>
          <button type="button" aria-label="Next working day" disabled={day === today} onClick={() => goTo(day + 1)} className={arrowButton}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 12 4-4-4-4" stroke="var(--color-blue)" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        </div>
      </div>

      <ul aria-label="Choose a group to see only those people" className="grid grid-cols-2 gap-3 sm:gap-5 min-[64rem]:grid-cols-4">
        {groups.map((g) => {
          const active = group === g.status;
          return (
            <li key={g.status}>
              <button type="button" aria-pressed={active} onClick={() => { setGroup(active ? null : g.status); setPage(0); }} className={`flex w-full items-center justify-between gap-3 rounded-3xl p-4 text-left transition-colors sm:p-5 ${active ? "bg-brand text-white" : "bg-surface hover:bg-chip"}`}>
                <span>
                  <span className={`block text-sm ${active ? "" : "text-ink-2"}`}>{g.label}</span>
                  <span className="mt-2 block text-[28px] font-bold leading-none tracking-tight">{counts[g.status]}</span>
                </span>
                <span className="max-sm:hidden"><IconChip name={g.icon} /></span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className={twoColumns}>
        <ListCard
          title={group ? `${groups.find((g) => g.status === group)?.label} · ${found.length}` : `Everyone · ${found.length}`}
          headings={["Employee", "Clock in", "Clock out", "Status"]}
          filters={group && <Button tone="secondary" onClick={() => { setGroup(null); setPage(0); }} className="px-4">Show everyone</Button>}
        >
          {shown.map((p) => (
            <RequestRow
              key={p.name} selected={p.name === person?.name} onSelect={() => { setSelectedName(p.name); reveal(); }}
              row={{ name: p.name, team: p.team, request: inText(p.entry), dates: inNote(p.name, p.entry), third: outOf(p.entry), when: hours(p.entry), tone: dayBadge[p.entry.status], status: p.entry.status }}
            />
          ))}
          {found.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-2">Nobody in this group on this day.</li>}
          {found.length > PER_PAGE && (
            <li className="flex flex-wrap items-center justify-between gap-3 px-3 pb-3 pt-4">
              <p role="status" className="text-[13px] text-ink-2">Showing {page * PER_PAGE + 1}–{page * PER_PAGE + shown.length} of {found.length}</p>
              <div className="flex gap-3">
                <Button tone="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
                <Button tone="secondary" disabled={(page + 1) * PER_PAGE >= found.length} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            </li>
          )}
        </ListCard>

        {person && (
          <section ref={ref} aria-label={`Attendance of ${person.name}`} className={`${detailCard} self-start`}>
            <DetailHeader name={person.name} note={`${person.team} · reports to ${lead}`} />
            <Facts items={[["Clock in", inText(person.entry)], ["Clock out", outOf(person.entry)], ["Hours", hours(person.entry) || "—"]]} />
            <History name={person.name} day={day} />
            {issue && (
              <div className={`rounded-2xl p-4 text-sm ${isOpen(issue.id) ? "bg-warning-subtle" : "bg-success-subtle"}`}>
                <p className="font-medium">{issue.issue}</p>
                <p className="mt-0.5 text-[13px] text-ink-2">{isOpen(issue.id) ? "Waiting for the People team" : marks[`${issue.name}|${issue.day}`] ? "Changed by you" : issue.result}</p>
              </div>
            )}
            {!issue && marks[`${person.name}|${day}`] && <p className="text-[13px] text-ink-2">Changed by you.</p>}
            {!canChange(person.name) && !monthLocked && <p className="text-[13px] text-ink-2">You can’t change your own record. Someone else on the People team can.</p>}
            <div className="flex flex-wrap gap-2">
              {issue && isOpen(issue.id) && <ButtonLink href={`/attendance/follow-up?id=${issue.id}`} className="flex-1 px-3">Follow up</ButtonLink>}
              {!(issue && isOpen(issue.id)) && !monthLocked && canChange(person.name) && <Button onClick={() => setChanging(true)} className="flex-1 px-3">Change record</Button>}
              <ButtonLink href={`/employees/profile?id=${profile}`} tone="secondary" className="flex-1 px-3">View profile</ButtonLink>
            </div>
          </section>
        )}
      </div>
      {changing && person && <ChangeRecord name={person.name} day={day} onClose={() => setChanging(false)} />}
    </>
  );
}
