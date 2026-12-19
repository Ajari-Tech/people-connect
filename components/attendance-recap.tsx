"use client";

import { useState } from "react";
import { dayBadge } from "@/components/attendance-daily";
import { FilterSelect } from "@/components/form";
import { Modal } from "@/components/modal";
import { Avatar, Badge, Button, ButtonLink, Card, chipClass, tableHead, type BadgeTone } from "@/components/ui";
import { hoursOf, hoursText, peopleOn, recapOf, today, type Bucket, type Entry } from "@/lib/attendance";
import { downloadCsv } from "@/lib/csv";
import { days } from "@/lib/data";
import { departments } from "@/lib/people";
import { useWork } from "@/lib/work-store";

const PER_PAGE = 10;
const columns: { status: Bucket; label: string }[] = [
  { status: "On time", label: "On time" },
  { status: "Late", label: "Late" },
  { status: "On leave", label: "On leave" },
  { status: "Absent", label: "Not here" },
];

const badgeOf = (open: boolean): { tone: BadgeTone; label: string } => (open ? { tone: "warning", label: "Needs follow-up" } : { tone: "success", label: "Complete" });

const timesOf = (entry: Entry, day: number) => (entry.in ? `${entry.in} – ${entry.out ?? (day === today ? "now" : "missing")}` : "—");

/** Everyone's attendance on one line each, to check before the month closes. */
export function AttendanceRecap() {
  const { marks, resolved, issues, employees } = useWork();
  const [department, setDepartment] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [openName, setOpenName] = useState<string | null>(null);

  const everyone = peopleOn(today).map((p) => {
    const issue = issues.find((x) => x.name === p.name && !x.decided && !resolved.includes(x.id));
    return { ...p, ...recapOf(p.name, marks, resolved), issue };
  }).sort((a, b) => Number(Boolean(b.issue)) - Number(Boolean(a.issue)) || b.counts.Absent - a.counts.Absent || b.counts.Late - a.counts.Late || a.name.localeCompare(b.name));

  const inDepartment = everyone.filter((p) => !department || p.team === department);
  const open = inDepartment.filter((p) => p.issue);
  const found = onlyOpen ? open : inDepartment;
  const lastPage = Math.max(0, Math.ceil(found.length / PER_PAGE) - 1);
  const current = Math.min(page, lastPage);
  const shown = found.slice(current * PER_PAGE, (current + 1) * PER_PAGE);
  const person = everyone.find((p) => p.name === openName);

  const exportRecap = () => downloadCsv("attendance-recap-july-2026", [
    ["Name", "Department", ...columns.map((c) => `${c.label} (days)`), "Hours", "Days without clock-out", "Status"],
    ...found.map((p) => [p.name, p.team, ...columns.map((c) => p.counts[c.status]), Number((p.minutes / 60).toFixed(2)), p.missingOut, badgeOf(Boolean(p.issue)).label]),
  ]);

  return (
    <Card
      title="Attendance recap"
      description="8 to 21 July. Choose a person to see every day."
      action={<Button tone="secondary" disabled={found.length === 0} onClick={exportRecap}>Export</Button>}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Filter the recap" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!onlyOpen} onClick={() => { setOnlyOpen(false); setPage(0); }} className={chipClass(!onlyOpen)}>Everyone · {inDepartment.length}</button>
          <button type="button" aria-pressed={onlyOpen} onClick={() => { setOnlyOpen(true); setPage(0); }} className={chipClass(onlyOpen)}>Needs follow-up · {open.length}</button>
        </div>
        <div className="sm:ml-auto"><FilterSelect label="All departments" fill="bg-subtle" options={departments} value={department} onChange={(value) => { setDepartment(value); setPage(0); }} /></div>
      </div>

      {found.length > 0 ? (
        <div className="-mx-3 mt-5">
          <table className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-1 text-left text-sm">
            <thead className={tableHead}>
              <tr>
                <th scope="col" className="pb-2 pl-3 font-medium md:w-[26%]">Employee</th>
                {columns.map((c) => <th key={c.status} scope="col" className="pb-2 pr-3 text-right font-medium max-md:hidden">{c.label}</th>)}
                <th scope="col" className="pb-2 pr-3 text-right font-medium max-sm:hidden sm:w-28 xl:w-32">Hours</th>
                <th scope="col" className="w-40 pb-2 pl-3 font-medium xl:w-48 xl:pl-8">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                // The name is the real button, for keyboards and screen readers. The rest of the row follows it for the mouse.
                <tr key={p.name} onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) setOpenName(p.name); }} className="cursor-pointer [&>*]:transition-colors hover:[&>*]:bg-chip">
                  <th scope="row" className="rounded-l-xl py-2.5 pl-3 font-medium">
                    <button type="button" aria-haspopup="dialog" onClick={() => setOpenName(p.name)} className="flex w-full items-center gap-3 rounded-xl text-left">
                      <Avatar name={p.name} />
                      <span className="min-w-0">
                        <span className="block truncate">{p.name}</span>
                        <span className="block truncate text-xs font-normal text-ink-2 max-md:hidden">{p.team}</span>
                        <span className="block text-xs font-normal text-ink-2 md:hidden">{columns.filter((c) => p.counts[c.status]).map((c) => `${p.counts[c.status]} ${c.label.toLowerCase()}`).join(", ")}</span>
                        <span className="block text-xs font-normal text-ink-2 sm:hidden">{hoursText(p.minutes)}</span>
                      </span>
                    </button>
                  </th>
                  {columns.map((c) => <td key={c.status} className={`pr-3 text-right tabular-nums max-md:hidden ${p.counts[c.status] ? "font-medium" : "text-ink-3"}`}>{p.counts[c.status]}</td>)}
                  <td className="pr-3 text-right tabular-nums max-sm:hidden"><span className="block">{hoursText(p.minutes)}</span>{p.missingOut > 0 && <span className="block text-xs text-ink-2">{p.missingOut} without clock-out</span>}</td>
                  <td className="rounded-r-xl pl-3 xl:pl-8"><Badge tone={badgeOf(Boolean(p.issue)).tone}>{badgeOf(Boolean(p.issue)).label}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="py-10 text-center text-sm text-ink-2">{onlyOpen ? "Nothing left to follow up here." : "Nobody in this department."}</p>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-ink-2"><span role="status">{found.length > 0 && `Showing ${current * PER_PAGE + 1}–${current * PER_PAGE + shown.length} of ${found.length}. `}</span>Hours count finished days only.</p>
        {found.length > PER_PAGE && (
          <div className="flex gap-3">
            <Button tone="secondary" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</Button>
            <Button tone="secondary" disabled={current === lastPage} onClick={() => setPage(current + 1)}>Next</Button>
          </div>
        )}
      </div>

      {person && (
        <Modal title={person.name} description={`${person.team} · ${hoursText(person.minutes)} from 8 to 21 July`} onClose={() => setOpenName(null)}>
          {person.issue && (
            <div className="mb-4 rounded-2xl bg-warning-subtle p-4 text-sm">
              <p className="font-medium">{days[person.issue.day]} Jul: {person.issue.issue}</p>
              <p className="mt-0.5 text-[13px] text-ink-2">Waiting for the People team</p>
            </div>
          )}
          <ol className="rounded-2xl bg-subtle px-4 py-2">
            {person.records.map(({ day, entry }) => (
              <li key={day} className="grid min-h-10 grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-3 text-[13px]">
                <span className="font-medium">{days[day]}</span>
                <span className="text-ink-2 tabular-nums">{entry ? timesOf(entry, day) : "Not joined yet"}{entry && hoursOf(entry) && <span className="max-sm:hidden"> · {hoursOf(entry)}</span>}</span>
                {entry && <Badge tone={dayBadge[entry.status]}>{entry.status}</Badge>}
              </li>
            ))}
          </ol>
          <div className="mt-5 flex gap-2">
            {person.issue && <ButtonLink href={`/attendance/follow-up?id=${person.issue.id}`} className="flex-1 px-3">Follow up</ButtonLink>}
            <ButtonLink href={`/employees/profile?id=${employees.find((e) => e.name === person.name)?.id}`} tone="secondary" className="flex-1 px-3">View profile</ButtonLink>
          </div>
        </Modal>
      )}
    </Card>
  );
}
