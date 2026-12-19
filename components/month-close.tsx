"use client";

import { useState, type ReactNode } from "react";
import { AttendanceRecap } from "@/components/attendance-recap";
import { SplitBar } from "@/components/bars";
import { Modal } from "@/components/modal";
import { Badge, Button, ButtonLink, Card } from "@/components/ui";
import { countsFor, type Bucket } from "@/lib/attendance";
import { days } from "@/lib/data";
import { useWork } from "@/lib/work-store";

function Step({ number, done, title, note, action }: { number: number; done: boolean; title: string; note: string; action?: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-chip p-4">
      <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${done ? "bg-success text-white" : "bg-tonal text-brand"}`}>
        {done ? <svg width="14" height="12" viewBox="0 0 12 10"><path d="m2 5 2.800 2.800L10 2" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /></svg> : number}
      </span>
      <div className="min-w-0 flex-1 basis-52"><h3 className="text-sm font-semibold">{title}{done && <span className="sr-only"> (done)</span>}</h3><p className="mt-0.5 text-[13px] text-ink-2">{note}</p></div>
      {action && <div className="max-sm:w-full max-sm:pl-13">{action}</div>}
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

  return (
    <div className="grid grid-cols-1 gap-5 min-[80rem]:grid-cols-[minmax(0,1fr)_320px] min-[85rem]:grid-cols-[minmax(0,1fr)_360px]">
      <Card title="Close July in 3 steps" description={monthLocked ? "July is closed. Attendance is read-only now." : "Cut-off is 25 Jul, 4 days left."} action={monthLocked && <Badge tone="success">Closed</Badge>}>
        <ol className="space-y-3">
          <Step
            number={1} done={ready} title="Decide open records"
            note={ready ? "Everything is decided." : `${openIssues} ${openIssues === 1 ? "record needs" : "records need"} a decision from the People team.`}
            action={!ready && <ButtonLink href="/attendance/follow-up" className="max-sm:w-full">Open follow-up</ButtonLink>}
          />
          <Step
            number={2} done={monthLocked || (ready && checked)} title="Check the recap"
            note="See everyone’s days and hours on one line each."
            action={<Button tone="secondary" onClick={() => { setChecked(true); document.getElementById("recap")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="max-sm:w-full">See recap</Button>}
          />
          <Step
            number={3} done={monthLocked} title="Close the month"
            note={monthLocked ? "Found a mistake? Reopen July to change it." : ready ? "July becomes read-only for everyone." : "Available after step 1."}
            action={<Button tone={monthLocked ? "secondary" : "primary"} disabled={!monthLocked && !ready} onClick={() => setConfirming(true)} className="max-sm:w-full">{monthLocked ? "Reopen July" : "Close July"}</Button>}
          />
        </ol>
      </Card>

      <Card title="July so far" description="Last 10 working days, everyone">
        <SplitBar label="Days by attendance status" data={parts.map((p) => { const value = totals.reduce((n, c) => n + c[p.status], 0); return { name: p.name, value, text: `${value} days`, color: p.color }; })} />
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
