"use client";

import Link from "next/link";
import { statusBadge } from "@/components/request-parts";
import { Avatar, Badge, tableHead } from "@/components/ui";
import { claimLabel, leadRequests, leaveLabel, user, type StaffStatus } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";
import { formatDate } from "@/lib/people";
import { useWork } from "@/lib/work-store";

type Item = { id: string; name: string; request: string; dates: string; asked: string; decider: string; status: StaffStatus | "approve"; href: string };

const SHOWN = 6;

/** "Today · 09:14" → 210914, "Mon 20 Jul" → 200000. All sample requests are from July, so the day is enough to sort by. */
function sortKey(asked: string) {
  const day = asked.startsWith("Today") ? 21 : Number(asked.match(/\d+/)?.[0]);
  const time = asked.match(/(\d\d):(\d\d)/);
  return day * 10_000 + (time ? Number(time[1] + time[2]) : 0);
}

/** Newest leave and overtime requests from everyone, with the same live status as the Leave and Overtime pages. */
export function RecentRequests() {
  const { decisions, staff } = useLeave();
  const { claims, myRequests, employees } = useWork();
  const myLead = employees.find((e) => e.name === user.name)?.lead ?? "";

  const items: Item[] = [
    ...leadRequests.map((r) => ({ id: `l-${r.id}`, name: r.name, request: leaveLabel(r), dates: r.dates, asked: r.asked, decider: "You", status: decisions[r.id] ?? ("approve" as const), href: "/leave" })),
    ...staff.map((r) => ({ id: `s-${r.id}`, name: r.name, request: leaveLabel(r), dates: r.dates, asked: r.submitted, decider: r.lead, status: r.status, href: "/leave/monitor" })),
    ...claims.map((c) => ({ id: c.id, name: c.name, request: claimLabel(c), dates: c.dates, asked: c.submitted, decider: c.lead, status: c.status, href: "/overtime" })),
  ].sort((a, b) => sortKey(b.asked) - sortKey(a.asked));
  const mine = myRequests.map((r): Item => ({ id: r.id, name: user.name, request: leaveLabel(r), dates: r.from === r.to ? formatDate(r.from) : `${formatDate(r.from)} – ${formatDate(r.to)}`, asked: "Just now", decider: myLead, status: "waiting", href: "/request-leave" }));
  const rows = [...mine, ...items].slice(0, SHOWN);

  return (
    <section aria-labelledby="requests-title" className="rounded-3xl bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="requests-title" className="font-semibold">Recent requests</h2>
        <Link href="/leave" className="-my-2 flex min-h-11 items-center rounded-lg text-[13px] font-semibold text-brand hover:underline">View all</Link>
      </div>
      <table className="mt-3 w-full text-left text-sm">
        <thead className={tableHead}>
          <tr>
            <th scope="col" className="py-3 font-medium">Employee</th>
            <th scope="col" className="py-3 font-medium max-md:hidden">Request</th>
            <th scope="col" className="py-3 font-medium max-lg:hidden">Asked</th>
            <th scope="col" className="py-3 font-medium max-lg:hidden">Decided by</th>
            <th scope="col" className="py-3 font-medium max-md:text-right">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const badge = r.status === "approve" ? { tone: "warning" as const, label: "To approve" } : statusBadge[r.status];
            return (
              <tr key={r.id}>
                <th scope="row" className="py-1.5 pr-3 font-medium">
                  <Link href={r.href} className="group flex min-h-11 items-center gap-3 rounded-xl">
                    <Avatar name={r.name} />
                    <span><span>{r.name}</span><span className="block text-xs font-normal text-ink-2 md:hidden">{r.request}</span></span>
                  </Link>
                </th>
                <td className="pr-3 max-md:hidden">{r.request}<span className="block text-xs text-ink-2">{r.dates}</span></td>
                <td className="pr-3 text-ink-2 max-lg:hidden">{r.asked}</td>
                <td className="pr-3 text-ink-2 max-lg:hidden">{r.decider}</td>
                <td className="max-md:text-right"><Badge tone={badge.tone}>{badge.label}</Badge></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
