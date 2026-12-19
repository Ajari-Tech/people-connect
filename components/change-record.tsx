"use client";

import { useState } from "react";
import { SelectField, TextField } from "@/components/form";
import { Modal } from "@/components/modal";
import { Button } from "@/components/ui";
import { entryFor, fullDay, LATE_AFTER, today, type DayStatus } from "@/lib/attendance";
import { user } from "@/lib/data";
import { useWork } from "@/lib/work-store";

/** Nobody changes their own attendance, not even on the People team. */
export const canChange = (name: string) => name !== user.name;

/** Only the People team sees this. Everyone else asks for a correction in the employee app. */
export function ChangeRecord({ name, day, onClose }: { name: string; day: number; onClose: () => void }) {
  const { mark, marks, resolved } = useWork();
  const now = entryFor(name, day, marks, resolved);
  const [kind, setKind] = useState(now.in ? "Present" : now.status === "On leave" ? "On leave" : "Absent");
  const [start, setStart] = useState(now.in ?? "09:00");
  const [end, setEnd] = useState(now.out ?? "");
  const [error, setError] = useState("");

  return (
    <Modal title="Change record" description={`${name} · ${fullDay(day)}`} onClose={onClose}>
      <form noValidate className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        if (kind === "Present" && !start) return setError("Enter the clock-in time.");
        if (kind === "Present" && !end && day !== today) return setError("Enter the clock-out time.");
        if (kind === "Present" && end && end <= start) return setError("Clock-out must be later than clock-in.");
        mark(name, day, kind === "Present" ? { status: start > LATE_AFTER ? "Late" : "On time", in: start, out: end || undefined } : { status: kind as DayStatus });
        onClose();
      }}>
        <SelectField id="mark-kind" label="Status" options={["Present", "On leave", "Absent"]} value={kind} onChange={(e) => { setKind(e.target.value); setError(""); }} />
        {kind === "Present" && (
          <div className="grid grid-cols-2 items-start gap-4">
            <TextField id="mark-in" label="Clock in" type="time" value={start} onChange={(e) => { setStart(e.target.value); setError(""); }} hint={`Late after ${LATE_AFTER}`} />
            <TextField id="mark-out" label={day === today ? "Clock out (optional)" : "Clock out"} type="time" value={end} onChange={(e) => { setEnd(e.target.value); setError(""); }} />
          </div>
        )}
        <p role="alert" className={error ? "text-[13px] text-danger" : "hidden"}>{error}</p>
        <div className="flex gap-2 pt-2"><Button type="submit" className="flex-1">Save</Button><Button tone="secondary" onClick={onClose} className="flex-1">Cancel</Button></div>
      </form>
    </Modal>
  );
}
