"use client";

import { StatCard } from "@/components/stat-card";
import { countsFor, today } from "@/lib/attendance";
import { leadRequests, openPositions } from "@/lib/data";
import { headcountByMonth } from "@/lib/people";
import { useWork } from "@/lib/work-store";

/** Counted from the same records as the Employees and Attendance pages, so changes there show up here. */
export function DashboardStats() {
  const { employees, marks, resolved } = useWork();
  const headcount = employees.filter((e) => e.status !== "Offboarded").length;
  const counts = countsFor(today, marks, resolved);
  return (
    <ul aria-label="Today in numbers" className="grid gap-5 sm:grid-cols-2 min-[85rem]:grid-cols-4">
      <StatCard label="Total Employees" value={headcount} note={`+${headcount - headcountByMonth[0]} since August 2025`} trend icon="users" />
      <StatCard label="Present Today" value={counts["On time"] + counts.Late} note={`${counts["On time"]} on time, ${counts.Late} late`} icon="user-check" />
      <StatCard label="On Leave" value={counts["On leave"]} note={`${leadRequests.length} leads asked for leave`} icon="calendar-off" />
      <StatCard label="Open Positions" value={openPositions.total} note={`${openPositions.finalRound} in final round`} icon="briefcase" />
    </ul>
  );
}
