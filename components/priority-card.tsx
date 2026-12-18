"use client";

import Link from "next/link";
import { Avatar, Badge } from "@/components/ui";
import { leaveLabel, managerRequests, overtimeWaiting } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";

export function PriorityCard() {
  const { decisions } = useLeave();
  const leave = managerRequests
    .filter((r) => !decisions[r.id])
    .map((r) => ({ id: r.id, name: r.name, detail: leaveLabel(r), href: "/leave" }));
  const waiting = [...leave, ...overtimeWaiting.map((r) => ({ ...r, href: "/overtime" }))];

  return (
    <section aria-labelledby="priority-title" className="bg-priority flex flex-col gap-3 rounded-3xl p-5 text-white">
      <h2 id="priority-title" className="font-semibold">Managers to approve <span className="ml-1 text-sm font-medium">{waiting.length}</span></h2>
      <ul className="flex flex-1 flex-col gap-3">
        {waiting.slice(0, 3).map((r) => (
          <li key={r.id}>
            <Link href={r.href} className="glass flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-white/10 focus-visible:outline-white">
              <Avatar name={r.name} className="size-10 text-sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{r.name}</span>
                <span className="block truncate text-xs text-[#e8efff]">{r.detail}</span>
              </span>
              <Badge tone="warning">Pending</Badge>
            </Link>
          </li>
        ))}
      </ul>
      {waiting.length > 3 && <p className="text-xs text-[#e8efff]">And {waiting.length - 3} more waiting</p>}
    </section>
  );
}
