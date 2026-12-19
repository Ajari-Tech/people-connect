"use client";

import type { ReactNode } from "react";
import { BarRows, Columns, SplitBar } from "@/components/bars";
import { Button, Note, PageHeader } from "@/components/ui";
import { downloadCsv } from "@/lib/csv";
import { attendanceByDay, departmentStats, leaveLog, today } from "@/lib/attendance";
import { HEADCOUNT, headcountByMonth } from "@/lib/people";

type Rows = (string | number)[][];
const perStaff = (d: { overtime: number; staff: number }) => d.overtime / d.staff;
const percent = (part: number, whole: number) => Math.round((part / whole) * 100);

const months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];
const headcount = months.map((label, i) => ({ label, value: headcountByMonth[i] }));
const joined = headcountByMonth.map((n, i) => (i ? n - headcountByMonth[i - 1] : 0));

const onTime = departmentStats.map((d) => ({ ...d, rate: (d.onTime / d.people) * 100 })).sort((a, b) => b.rate - a.rate);
const best = onTime[0];
const lowest = onTime[onTime.length - 1];
const company = attendanceByDay()[today];

const overtime = [...departmentStats].sort((a, b) => b.overtime - a.overtime);
const overtimeTotal = overtime.reduce((n, d) => n + d.overtime, 0);
const mostEach = [...overtime].sort((a, b) => perStaff(b) - perStaff(a))[0];

/** Days away over the last 10 working days. Annual and sick leave have the same colours as on the employee profile. */
const leave = [["Annual", "bg-blue"], ["Sick", "bg-amber-mark"], ["Special", "bg-blue-soft"]]
  .map(([name, color]) => ({ name, color, days: leaveLog.filter((l) => l.type === name).reduce((n, l) => n + l.to - l.from + 1, 0) }));
const leaveDays = leave.reduce((n, l) => n + l.days, 0);

const files: Record<"headcount" | "leave" | "onTime" | "overtime", { title: string; file: string; rows: Rows }> = {
  headcount: { title: "Headcount", file: "headcount", rows: [["Month", "Headcount", "Joined"], ...headcount.map((h, i) => [h.label, h.value, i ? joined[i] : ""])] },
  leave: { title: "Leave by type", file: "leave-by-type", rows: [["Type", "Days"], ...leave.map((l) => [l.name, l.days])] },
  onTime: { title: "On time today", file: "on-time-by-department", rows: [["Department", "On time", "People", "Rate %"], ...onTime.map((d) => [d.name, d.onTime, d.people, d.rate.toFixed(1)])] },
  overtime: { title: "Overtime in July", file: "overtime-by-department", rows: [["Department", "Hours", "Hours per staff member"], ...overtime.map((d) => [d.name, d.overtime, perStaff(d).toFixed(2)])] },
};

/** Read from top to bottom: the question, the answer, what stands out, then the detail. */
function Report({ id, period, figure, unit, finding, children }: { id: keyof typeof files; period: string; figure: string; unit: string; finding: string; children: ReactNode }) {
  const { title, file, rows } = files[id];
  return (
    <section aria-labelledby={`report-${id}`} className="flex min-w-0 flex-col rounded-3xl bg-surface p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={`report-${id}`} className="font-semibold">{title}</h2>
          <p className="mt-0.5 text-[13px] text-ink-2">{period}</p>
        </div>
        <Button tone="quiet" aria-label={`Export ${title}`} onClick={() => downloadCsv(file, rows)} className="-mr-5 -mt-2.5 text-[13px]">Export</Button>
      </div>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1"><span className="text-[32px] font-bold leading-none tracking-tight">{figure}</span><span className="text-sm text-ink-2">{unit}</span></p>
      <p className="mb-6 mt-2 text-pretty text-sm">{finding}</p>
      <div className="mt-auto">{children}</div>
    </section>
  );
}

export function Reports() {
  const exportAll = () => downloadCsv("reports", Object.values(files).flatMap(({ title, rows }, i): Rows => [...(i ? [[""]] : []), [title], ...rows]));
  const newest = joined[joined.length - 1];
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Reports" description="As of Tuesday, July 21, 2026" action={<Button tone="surface" onClick={exportAll}>Export all</Button>} />
      <div className="grid grid-cols-1 gap-5 min-[80rem]:grid-cols-2">
        <Report id="headcount" period="Last 12 months" figure={String(HEADCOUNT)} unit="people" finding={`${HEADCOUNT - headcountByMonth[0]} more than in August 2025. ${newest} joined in July, the most in one month.`}>
          <Columns plot={136} label="Headcount at the end of each month" unit="People" data={headcount} />
        </Report>
        <Report id="leave" period="Last 10 working days" figure={String(leaveDays)} unit="days away" finding={`More than half was annual leave, ${leave[0].days} of ${leaveDays} days.`}>
          <SplitBar label="Days away by type of leave" data={leave.map((l) => ({ name: `${l.name} leave`, value: l.days, text: `${l.days} days`, color: l.color }))} />
        </Report>
        <Report id="onTime" period="By department" figure={`${company.rate.toFixed(1)}%`} unit={`${company.onTime} of ${company.people} people`} finding={`${lowest.name} is the lowest at ${Math.round(lowest.rate)}%. ${best.name} is the highest at ${Math.round(best.rate)}%.`}>
          <BarRows label="On time today by department" max={100} focus={lowest.name} data={onTime.map((d) => ({ name: d.name, note: `${d.onTime} of ${d.people} people`, value: d.rate, text: `${Math.round(d.rate)}%` }))} />
        </Report>
        <Report id="overtime" period="By department. Staff only, leads are not eligible" figure={String(overtimeTotal)} unit="hours so far" finding={`${overtime[0].name} worked ${percent(overtime[0].overtime, overtimeTotal)}% of them. ${mostEach.name} has the most per person, ${perStaff(mostEach).toFixed(1)}h.`}>
          <BarRows label="Overtime hours in July by department" focus={overtime[0].name} data={overtime.map((d) => ({ name: d.name, note: `${perStaff(d).toFixed(1)}h per person`, value: d.overtime, text: `${d.overtime}h` }))} />
        </Report>
      </div>
      <Note>These reports use sample data. Changes you make in the demo, such as approving a request, don’t change them.</Note>
    </div>
  );
}
