"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChangeRecord } from "@/components/change-record";
import { Avatar, Badge, Button, ButtonLink, chipClass, Note } from "@/components/ui";
import type { AttendanceIssue, Entry } from "@/lib/attendance";
import { days, user } from "@/lib/data";
import { useWork } from "@/lib/work-store";

const firstName = (name: string) => name.split(" ")[0];
const changedTo = (entry: Entry) => (entry.in ? `Changed to ${entry.in} – ${entry.out ?? "still working"}` : `Changed to ${entry.status.toLowerCase()}`);

/** What is known besides the record itself, so the decision can be made from the list. */
function evidence(x: AttendanceIssue) {
  const lead = firstName(x.lead);
  if (x.answer) return `${lead} said: “${x.answer}”`;
  if (x.asked === "Just now") return `Asked ${lead} just now.`;
  if (x.asked) return `Asked ${lead} on ${x.asked.split(" · ")[0]}, no answer yet.`;
  return x.tip;
}

/** One record on one line: what happened, what is known, and the decision. */
export function AttendanceFollowUp() {
  const { issues, resolved, resolve, reopen, askLead, openIssues, marks, monthLocked } = useWork();
  const linkedId = useSearchParams().get("id");
  const linkedRef = useRef<HTMLLIElement>(null);
  const isDone = (x: AttendanceIssue) => Boolean(x.decided) || resolved.includes(x.id);
  const openIds = () => issues.filter((x) => !isDone(x)).map((x) => x.id);

  const [view, setView] = useState<"open" | "done">(() => (issues.some((x) => x.id === linkedId && isDone(x)) ? "done" : "open"));
  // Decided records stay in place until the view changes: nothing jumps under the pointer, and Undo is right there.
  const [kept, setKept] = useState(openIds);
  const [changing, setChanging] = useState<AttendanceIssue | null>(null);
  const [justUsed, setJustUsed] = useState<string | null>(null);

  // Coming from the daily monitor or the recap: bring that record into view.
  useEffect(() => {
    if (!linkedId) return;
    // The list can still be hidden while the page loads, so wait until the row is on screen.
    let frame = requestAnimationFrame(function reveal() {
      if (linkedRef.current?.offsetHeight) linkedRef.current.scrollIntoView({ block: "center" });
      else frame = requestAnimationFrame(reveal);
    });
    return () => cancelAnimationFrame(frame);
  }, [linkedId]);

  const rows = issues.filter((x) => (view === "done" ? isDone(x) : !isDone(x) || kept.includes(x.id)));
  const show = (next: "open" | "done") => { setView(next); setKept(openIds()); setJustUsed(null); };

  return (
    <>
      {monthLocked ? (
        <Note>July is closed, so these records are read-only. You can reopen July under Month close.</Note>
      ) : openIssues === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-success-subtle p-5">
          <div><h2 className="text-sm font-semibold">Everything is decided</h2><p className="mt-0.5 text-[13px] text-ink-2">Next, check the recap and close July.</p></div>
          <ButtonLink href="/attendance/month-close" className="max-sm:w-full">Go to month close</ButtonLink>
        </div>
      )}

      <section className="@container rounded-3xl bg-surface px-2 pb-2 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 px-3">
          <div>
            <h2 className="font-semibold">Records to follow up</h2>
            {!monthLocked && <p className="mt-0.5 text-[13px] text-ink-2">Accept the suggestion or change the record. Only the People team can do this.</p>}
          </div>
          <div role="group" aria-label="Filter records" className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={view === "open"} onClick={() => show("open")} className={chipClass(view === "open")}>To decide · {openIssues}</button>
            <button type="button" aria-pressed={view === "done"} onClick={() => show("done")} className={chipClass(view === "done")}>Done · {issues.length - openIssues}</button>
          </div>
        </div>
        <p role="status" className="sr-only">{openIssues} left to decide</p>

        <ul className="mt-4">
          {rows.map((x) => {
            const done = isDone(x);
            const changed = marks[`${x.name}|${x.day}`];
            const lead = firstName(x.lead);
            const known = evidence(x);
            return (
              <li
                key={x.id} ref={x.id === linkedId ? linkedRef : undefined} aria-label={`${x.name}, ${x.issue}`}
                className={`grid grid-cols-1 gap-3 rounded-2xl px-3 py-4 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_24rem] @4xl:items-center @4xl:gap-4 ${x.id === linkedId ? "bg-chip" : ""}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={x.name} />
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{x.name}</p><p className="truncate text-xs text-ink-2">{x.team} · {days[x.day]} Jul</p></div>
                </div>

                <div className="min-w-0 pl-12 text-[13px] text-ink-2 @4xl:pl-0">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink">
                    {x.issue}
                    {done ? <Badge tone="success">Done</Badge> : x.lateDays && <Badge tone="danger">{x.lateDays} days open</Badge>}
                  </p>
                  {done ? (
                    <p className="mt-1">{changed ? changedTo(changed) : x.result} · {x.decided ? `${user.name}, ${x.decided.split(" · ")[0]}` : "you, just now"}</p>
                  ) : (
                    <>
                      <p className="mt-1">{[x.recorded, x.source].filter(Boolean).join(" · ")}</p>
                      {known && <p className="mt-0.5">{known}</p>}
                    </>
                  )}
                </div>

                {!monthLocked && !x.decided && (
                  <div className={`flex flex-wrap gap-2 pl-12 @4xl:pl-0 ${done ? "justify-end" : ""}`}>
                    {done ? (
                      <Button tone="quiet" autoFocus={justUsed === x.id} onClick={() => { reopen(x.id); setJustUsed(x.id); }} className="px-4" aria-label={`Undo for ${x.name}`}>Undo</Button>
                    ) : (
                      <>
                        <Button tone="secondary" autoFocus={justUsed === x.id} onClick={() => { resolve(x.id); setJustUsed(x.id); }} className="px-3 max-sm:flex-1 sm:w-40">{x.action}</Button>
                        <Button tone="quiet" onClick={() => setChanging(x)} className="px-3 sm:w-22" aria-label={`Change the record of ${x.name}`}>Change</Button>
                        {!x.answer && x.asked !== "Just now" && <Button tone="quiet" onClick={() => askLead(x.id)} className="px-3" aria-label={`Ask ${x.lead} what happened with ${x.name}`}>{x.asked ? "Ask again" : `Ask ${lead}`}</Button>}
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
          {rows.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-2">Nothing left to decide.</li>}
        </ul>
      </section>
      {changing && <ChangeRecord name={changing.name} day={changing.day} onClose={() => setChanging(null)} />}
    </>
  );
}
