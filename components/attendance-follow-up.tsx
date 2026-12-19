"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChangeRecord } from "@/components/change-record";
import { DetailHeader, detailCard, Facts, ListCard, RequestRow, twoColumns, useDetailScroll } from "@/components/request-parts";
import { Progress, type Step } from "@/components/staff-monitor";
import { Button, chipClass, Note, type BadgeTone } from "@/components/ui";
import type { AttendanceIssue, Entry } from "@/lib/attendance";
import { days, user } from "@/lib/data";
import { useWork } from "@/lib/work-store";

const firstName = (name: string) => name.split(" ")[0];
const changedTo = (entry: Entry) => (entry.in ? `Changed to ${entry.in} – ${entry.out ?? "still working"}` : `Changed to ${entry.status.toLowerCase()}`);

function stepsFor(x: AttendanceIssue, done: boolean, changed?: Entry): Step[] {
  const lead = firstName(x.lead);
  const steps: Step[] = [{ title: "Found", note: x.found, state: "done" }];
  if (x.asked) steps.push({ title: `Asked ${lead} what happened`, note: x.asked, state: "done" });
  if (x.answer) steps.push({ title: `${lead} answered`, note: `“${x.answer}”`, state: "done" });
  if (done) {
    steps.push({ title: x.decided ? `Decided by ${user.name}` : "Decided by you", note: x.decided ?? "Just now", state: "done" });
    steps.push({ title: "Record updated", note: changed ? changedTo(changed) : x.result, state: "done" });
  } else {
    steps.push({ title: "Waiting for the People team", note: x.asked && !x.answer ? `${lead} hasn’t answered yet. You can decide without it.` : x.lateDays ? `Open for ${x.lateDays} working days` : "Within the 2-day limit", state: "now" });
    steps.push({ title: "Record updates", note: "Right after you decide.", state: "next" });
  }
  return steps;
}

type View = "all" | "open" | "done";

export function AttendanceFollowUp() {
  const { issues, resolved, resolve, reopen, askLead, openIssues, marks, monthLocked } = useWork();
  const [view, setView] = useState<View>("all");
  const linkedId = useSearchParams().get("id");
  const [selectedId, setSelectedId] = useState(linkedId ?? issues[0].id);
  const [changing, setChanging] = useState(false);
  const { ref, reveal } = useDetailScroll();

  // Coming from the daily monitor on a small screen: go straight to the record, it sits below the list there.
  useEffect(() => {
    if (!linkedId || !window.matchMedia("(width < 80rem)").matches) return;
    const timer = setTimeout(() => ref.current?.scrollIntoView({ block: "start" }), 100);
    return () => clearTimeout(timer);
  }, [linkedId, ref]);

  const isDone = (x: AttendanceIssue) => Boolean(x.decided) || resolved.includes(x.id);
  const views: { value: View; label: string; count: number }[] = [
    { value: "all", label: "All", count: issues.length },
    { value: "open", label: "To decide", count: openIssues },
    { value: "done", label: "Done", count: issues.length - openIssues },
  ];
  // The chosen record stays in view after a decision, so Undo is still there.
  const rows = issues.filter((x) => view === "all" || isDone(x) === (view === "done"));
  const issue = issues.find((x) => x.id === selectedId && (rows.includes(x) || resolved.includes(x.id))) ?? rows[0];

  const badge = (x: AttendanceIssue): { tone: BadgeTone; status: string } =>
    isDone(x) ? { tone: "success", status: "Done" } : x.lateDays ? { tone: "danger", status: `Open · ${x.lateDays} days` } : { tone: "warning", status: "To decide" };
  const contact = (x: AttendanceIssue) => (x.answer ? "Answered" : x.asked ? `Asked ${x.asked.split(" · ")[0].replace("Just", "just")}` : "");

  return (
    <>
      <div className={twoColumns}>
        <ListCard
          title="Records to follow up"
          headings={["Employee", "What happened", "Their lead", "Status"]}
          filters={
            <div role="group" aria-label="Filter records" className="flex flex-wrap gap-2">
              {views.map((v) => <button key={v.value} type="button" aria-pressed={view === v.value} onClick={() => setView(v.value)} className={chipClass(view === v.value)}>{v.label} · {v.count}</button>)}
            </div>
          }
        >
          {rows.map((x) => (
            <RequestRow
              key={x.id} selected={x.id === issue?.id} onSelect={() => { setSelectedId(x.id); reveal(); }}
              row={{ name: x.name, team: x.team, request: x.issue, dates: `${days[x.day]} Jul`, third: x.lead, when: contact(x), ...badge(x) }}
            />
          ))}
          {rows.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-2">Nothing left to decide.</li>}
        </ListCard>

        {issue && (
          <section ref={ref} aria-label={`Record of ${issue.name}`} className={detailCard}>
            <DetailHeader name={issue.name} note={`${issue.team} · reports to ${issue.lead}`} />
            <Facts items={[["Day", `${days[issue.day]} Jul`], ["What happened", issue.issue], ["Recorded", issue.recorded], ["Clocked with", issue.source]]} />
            <Progress steps={stepsFor(issue, isDone(issue), marks[`${issue.name}|${issue.day}`])} />
            {!monthLocked && !issue.decided && (
              <div className="mt-auto space-y-2 pt-2" aria-live="polite">
                {resolved.includes(issue.id)
                  ? <Button tone="secondary" onClick={() => reopen(issue.id)} className="w-full">Undo</Button>
                  : (
                    <>
                      <div className="flex gap-2">
                        <Button onClick={() => resolve(issue.id)} className="flex-1 px-3">{issue.action}</Button>
                        <Button tone="secondary" onClick={() => setChanging(true)} className="flex-1 px-3">Change record</Button>
                      </div>
                      {!issue.answer && <Button tone="quiet" disabled={issue.asked === "Just now"} onClick={() => askLead(issue.id)} className="w-full">{issue.asked === "Just now" ? `Asked ${firstName(issue.lead)}` : `Ask ${firstName(issue.lead)} ${issue.asked ? "again" : "what happened"}`}</Button>}
                    </>
                  )}
              </div>
            )}
          </section>
        )}
      </div>
      <Note>Only the People team can change attendance. You can ask a lead what happened, but they can’t edit the record.</Note>
      {changing && issue && <ChangeRecord name={issue.name} day={issue.day} onClose={() => setChanging(false)} />}
    </>
  );
}
