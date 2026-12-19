"use client";

import { useState } from "react";
import { AttendanceRecap } from "@/components/attendance-recap";
import { SplitBar } from "@/components/bars";
import { Modal } from "@/components/modal";
import { Badge, Button, ButtonLink, Card } from "@/components/ui";
import { countsFor, type Bucket } from "@/lib/attendance";
import { days } from "@/lib/data";
import { useWork } from "@/lib/work-store";

function Step({ number, done, title, note }: { number: number; done: boolean; title: string; note: string }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-chip px-4 py-2.5 min-[34rem]:flex-col min-[34rem]:items-start min-[34rem]:gap-2 min-[34rem]:py-3 md:flex-row md:items-center md:gap-3">
      <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${done ? "bg-success text-white" : "bg-tonal text-brand"}`}>
        {done ? <svg width="12" height="10" viewBox="0 0 12 10"><path d="m2 5 2.800 2.800L10 2" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /></svg> : number}
      </span>
      <div className="min-w-0 max-[34rem]:flex max-[34rem]:flex-1 max-[34rem]:items-center max-[34rem]:justify-between max-[34rem]:gap-3"><h3 className="text-sm font-medium">{title}{done && <span className="sr-only"> (done)</span>}</h3><p className="text-xs text-ink-2">{note}</p></div>
    </li>
  );
}

const parts: { status: Bucket; name: string; color: string }[] = [
  { status: "On time", name: "On time", color: "bg-success-mark" },
  { status: "Late", name: "Late", color: "bg-amber-mark" },
  { status: "On leave", name: "On leave", color: "bg-blue-soft" },
  { status: "Absent", name: "Not here", color: "bg-danger-mark" },
];

export function MonthClose() {
  const { marks, resolved, openIssues, monthLocked, closeMonth, reopenMonth } = useWork();
  const [confirming, setConfirming] = useState(false);
  const [checked, setChecked] = useState(false);
  const totals = days.map((_, i) => countsFor(i, marks, resolved));
  const ready = openIssues === 0;
  const seeRecap = () => { setChecked(true); document.getElementById("recap")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <div className="grid grid-cols-1 gap-5 min-[80rem]:grid-cols-[minmax(0,1fr)_320px] min-[85rem]:grid-cols-[minmax(0,1fr)_360px]">
      <Card
        title="Close July"
        description={monthLocked ? "July is closed. Attendance is read-only now." : "Cut-off is 25 Jul, 4 days left."}
        action={
          // Only the step that comes next has a button.
          monthLocked
            ? <div className="flex items-center gap-3"><Badge tone="success">Closed</Badge><Button tone="secondary" onClick={() => setConfirming(true)}>Reopen July</Button></div>
            : ready
              ? <div className="flex gap-2"><Button tone="secondary" onClick={seeRecap}>See recap</Button><Button onClick={() => setConfirming(true)}>Close July</Button></div>
              : <ButtonLink href="/attendance/follow-up">Decide {openIssues} {openIssues === 1 ? "record" : "records"}</ButtonLink>
        }
      >
        <ol className="grid grid-cols-1 gap-2 min-[34rem]:grid-cols-3">
          <Step number={1} done={ready} title="Decide records" note={ready ? "All decided" : `${openIssues} left`} />
          <Step number={2} done={monthLocked || (ready && checked)} title="Check the recap" note="Days and hours" />
          <Step number={3} done={monthLocked} title="Close the month" note={monthLocked ? "Read-only" : ready ? "Ready to close" : "After step 1"} />
        </ol>
      </Card>

      <Card title="July so far" description="Days per status, last 10 working days">
        <SplitBar compact label="Days by attendance status" data={parts.map((p) => { const value = totals.reduce((n, c) => n + c[p.status], 0); return { name: p.name, value, text: String(value), color: p.color }; })} />
      </Card>

      <div id="recap" className="min-w-0 scroll-mt-4 min-[80rem]:col-span-2"><AttendanceRecap /></div>

      {confirming && (
        <Modal
          title={monthLocked ? "Reopen July 2026?" : "Close July 2026?"}
          description={monthLocked ? "The People team can change July again. Check the recap and close the month when you are done." : "Attendance for July becomes read-only. You can reopen it later if something is wrong."}
          onClose={() => setConfirming(false)}
        >
          <div className="flex gap-2">
            <Button onClick={() => { if (monthLocked) { reopenMonth(); setChecked(false); } else closeMonth(); setConfirming(false); }} className="flex-1">{monthLocked ? "Reopen July" : "Close July"}</Button>
            <Button tone="secondary" onClick={() => setConfirming(false)} className="flex-1">{monthLocked ? "Keep closed" : "Not yet"}</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
