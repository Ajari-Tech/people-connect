"use client";

import { useState, type KeyboardEvent } from "react";
import { attendanceByDay, today } from "@/lib/attendance";
import { smoothPath, type Point } from "@/lib/chart";
import { days } from "@/lib/data";
import { useWork } from "@/lib/work-store";

const LOW = 70;
const HIGH = 100;
const TICKS = [100, 90, 80, 70];
const last = today;

/* Positions are percentages of the plot, so the chart scales without distorting text or dots. */
const left = (i: number) => ((i + 0.5) / days.length) * 100;
const top = (rate: number) => ((HIGH - rate) / (HIGH - LOW)) * 100;
const fridays = days.flatMap((day, i) => (day.startsWith("Fri") ? [i] : []));

export function AttendanceChart() {
  const { marks, resolved } = useWork();
  const [active, setActive] = useState<number | null>(null);
  const attendance = attendanceByDay(marks, resolved);
  const line = smoothPath(attendance.map((d, i): Point => [left(i), top(d.rate)]));
  const average = attendance.reduce((sum, d) => sum + d.rate, 0) / attendance.length;
  const change = attendance[last].rate - attendance[last - 1].rate;
  const shown = active === null ? null : attendance[active];

  function onKeyDown(e: KeyboardEvent) {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (move) {
      e.preventDefault();
      setActive((i) => (i === null ? last : Math.min(last, Math.max(0, i + move))));
    } else if (e.key === "Escape") setActive(null);
  }

  return (
    <section aria-labelledby="rate-title" className="relative flex min-w-0 flex-col rounded-3xl bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id="rate-title" className="font-semibold">Attendance rate</h2>
          <p className="mt-1 text-[13px] text-ink-2">On time, last 10 working days. Fridays are the lowest.</p>
        </div>
        <p className="flex items-baseline gap-2">
          <span className="text-[28px] font-bold leading-none tracking-tight">{attendance[last].rate.toFixed(1)}%</span>
          <span className={`text-[13px] font-medium ${change < 0 ? "text-danger" : "text-success"}`}>{change < 0 ? "−" : "+"}{Math.abs(change).toFixed(1)} pts vs yesterday</span>
        </p>
      </div>

      <div
        role="group"
        tabIndex={0}
        aria-label="Attendance rate by day. Use the left and right arrow keys to read each day."
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        className="mt-5 flex flex-1 rounded-xl"
      >
        <div aria-hidden="true" className="relative mb-7 w-10 shrink-0 text-xs text-ink-2">
          {TICKS.map((t) => <span key={t} className="absolute -translate-y-1/2" style={{ top: `${top(t)}%` }}>{t}%</span>)}
        </div>

        <div
          className="relative min-h-[170px] flex-1 touch-pan-y"
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            setActive(Math.min(last, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * attendance.length))));
          }}
          onPointerLeave={() => setActive(null)}
        >
          <div aria-hidden="true" className="absolute inset-y-0 right-0 -my-2 rounded-xl bg-subtle" style={{ width: `${100 / attendance.length}%` }} />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-7">
            {TICKS.map((t) => <div key={t} className="absolute inset-x-0 h-px bg-line" style={{ top: `${top(t)}%` }} />)}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none">
              <defs>
                <linearGradient id="rate-wash" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="var(--color-blue)" stopOpacity="0.16" />
                  <stop offset="1" stopColor="var(--color-blue)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${line} L${left(last)} 100 L${left(0)} 100 Z`} fill="url(#rate-wash)" />
              <path d={`M0 ${top(average)}H100`} stroke="var(--color-ink-2)" strokeWidth="1.500" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
              <path d={line} stroke="var(--color-blue)" strokeWidth="2.500" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {active !== null && <div className="absolute inset-y-0 w-px bg-ink-3" style={{ left: `${left(active)}%` }} />}
            {attendance.map((d, i) => {
              const big = i === last || i === active;
              if (!big && !fridays.includes(i)) return null;
              return <span key={d.day} className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue ring-2 ring-surface ${big ? "size-2.5" : "size-1.5"}`} style={{ left: `${left(i)}%`, top: `${top(d.rate)}%` }} />;
            })}
            {active === null && fridays.map((i) => (
              <span key={i} className="absolute -translate-x-1/2 pt-1.5 text-xs font-semibold" style={{ left: `${left(i)}%`, top: `${top(attendance[i].rate)}%` }}>{attendance[i].rate.toFixed(1)}%</span>
            ))}
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex text-center text-xs text-ink-2">
            {attendance.map((d, i) => {
              const [weekday, date] = d.day.split(" ");
              return <span key={d.day} className={`flex-1 ${i === last ? "font-semibold text-ink" : ""}`}><span className="max-md:hidden">{i === last ? "Today" : `${weekday} `}</span><span className={i === last ? "md:hidden" : ""}>{date}</span></span>;
            })}
          </div>
          {shown && active !== null && (
            <div className="pointer-events-none absolute -top-3 z-10 whitespace-nowrap rounded-xl bg-brand px-3 py-2 text-xs text-white" style={{ left: `${left(active)}%`, transform: `translateX(${-left(active)}%)` }}>
              <span className="font-semibold">{shown.day} Jul · {shown.rate.toFixed(1)}%</span>
              <span className="block text-[#e8efff]">{shown.onTime} of {shown.people} on time</span>
            </div>
          )}
        </div>

        <div aria-hidden="true" className="relative mb-7 hidden w-24 shrink-0 sm:block">
          <span className="absolute -translate-y-1/2 pl-2 text-xs font-medium text-ink-2" style={{ top: `${top(average)}%` }}>Average {average.toFixed(1)}%</span>
        </div>
      </div>
      <p aria-hidden="true" className="mt-3 text-xs text-ink-2 sm:hidden">Dashed line: average {average.toFixed(1)}%</p>
      <p aria-live="polite" className="sr-only">{shown && `${shown.day} July, ${shown.rate.toFixed(1)}%, ${shown.onTime} on time`}</p>
      <div className="sr-only"><table>
        <caption>Attendance rate, last 10 working days. Average {average.toFixed(1)}%.</caption>
        <thead><tr><th scope="col">Day</th><th scope="col">Rate</th><th scope="col">On time</th></tr></thead>
        <tbody>{attendance.map((d) => <tr key={d.day}><th scope="row">{d.day} July</th><td>{d.rate.toFixed(1)}%</td><td>{d.onTime}</td></tr>)}</tbody>
      </table></div>
    </section>
  );
}
