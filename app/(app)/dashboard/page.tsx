import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AttendanceChart } from "@/components/attendance-chart";
import { Icon, type IconName } from "@/components/icon";
import { PriorityCard } from "@/components/priority-card";
import { SparkBars, SparkLine, SparkSegments } from "@/components/sparkline";
import { Avatar, Badge, ButtonLink, PageHeader } from "@/components/ui";
import { attendance, HEADCOUNT, headcountByMonth, managerRequests, onLeave, openPositions, recentHires, user } from "@/lib/data";

export const metadata: Metadata = { title: "Dashboard" };

const today = attendance[attendance.length - 1].onTime;
const yesterday = attendance[attendance.length - 2].onTime;

function StatCard({ label, value, note, trend, icon, chart }: { label: string; value: number; note: string; trend?: boolean; icon: IconName; chart: ReactNode }) {
  return (
    <li className="rounded-3xl bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-2">{label}</p>
        <span className="grid size-10 place-items-center rounded-xl bg-chip"><Icon name={icon} /></span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-[30px] font-bold leading-none tracking-tight">{value.toLocaleString("en-US")}</p>
        {chart}
      </div>
      <p className={`mt-3 flex items-center gap-1.5 text-[13px] ${trend ? "font-medium text-success" : "text-ink-2"}`}>
        {trend && <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M4 2h6v6" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" /></svg>}
        {note}
      </p>
    </li>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <PageHeader title={`Good morning, ${user.firstName}`} description="Here’s what’s happening across your team today." action={<ButtonLink href="/add-employee">+ Add Employee</ButtonLink>} />

      <ul aria-label="Today in numbers" className="grid gap-5 sm:grid-cols-2 min-[85rem]:grid-cols-4">
        <StatCard label="Total Employees" value={HEADCOUNT} note="+12% vs last year" trend icon="users" chart={<SparkLine data={headcountByMonth} />} />
        <StatCard label="Present Today" value={today} note={`+${today - yesterday} vs yesterday`} trend icon="user-check" chart={<SparkLine data={attendance.map((d) => d.onTime)} />} />
        <StatCard label="On Leave" value={onLeave[onLeave.length - 1]} note={`${managerRequests.length} managers asked for leave`} icon="calendar-off" chart={<SparkBars data={onLeave} />} />
        <StatCard label="Open Positions" value={openPositions.total} note={`${openPositions.finalRound} in final round`} icon="briefcase" chart={<SparkSegments value={openPositions.finalRound} total={openPositions.total} />} />
      </ul>

      <div className="grid grid-cols-1 gap-5 min-[80rem]:grid-cols-[minmax(0,1fr)_360px]">
        <AttendanceChart />
        <PriorityCard />
      </div>

      <section aria-labelledby="hires-title" className="rounded-3xl bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 id="hires-title" className="font-semibold">Recent hires</h2>
          <Link href="/employees" className="-my-2 flex min-h-11 items-center rounded-lg text-[13px] font-semibold text-brand hover:underline">View all</Link>
        </div>
        <table className="mt-3 w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-ink-2">
            <tr>
              <th scope="col" className="py-3 font-medium">Employee</th>
              <th scope="col" className="py-3 font-medium max-md:hidden">Role</th>
              <th scope="col" className="py-3 font-medium max-lg:hidden">Department</th>
              <th scope="col" className="py-3 font-medium max-md:hidden">Start date</th>
              <th scope="col" className="py-3 font-medium max-md:text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentHires.map((p) => (
              <tr key={p.name}>
                <th scope="row" className="py-2.5 font-medium">
                  <span className="flex items-center gap-3">
                    <Avatar name={p.name} />
                    <span>{p.name}<span className="block text-xs font-normal text-ink-2 md:hidden">{p.role}</span></span>
                  </span>
                </th>
                <td className="text-ink-2 max-md:hidden">{p.role}</td>
                <td className="text-ink-2 max-lg:hidden">{p.department}</td>
                <td className="text-ink-2 max-md:hidden">{p.start}</td>
                <td className="max-md:text-right"><Badge tone={p.status === "Active" ? "success" : "warning"}>{p.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
