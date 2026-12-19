"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLeave } from "@/lib/leave-store";
import { useWork } from "@/lib/work-store";

type Tab = { href: string; label: string; short?: string };

export function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="max-w-full self-start overflow-x-auto rounded-2xl bg-surface p-1">
      <ul className="flex">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link href={tab.href} aria-current={pathname === tab.href ? "page" : undefined} className={`flex min-h-10 items-center whitespace-nowrap rounded-xl px-3 text-[13px] font-medium transition-colors -outline-offset-2 sm:px-4 ${pathname === tab.href ? "bg-brand text-white" : "text-ink-2 hover:bg-subtle hover:text-ink"}`}>
              <span className={tab.short ? "max-sm:hidden" : undefined}>{tab.label}</span>
              {tab.short && <span className="sm:hidden">{tab.short}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function LeaveTabs() {
  const { waitingCount, openStaffCount } = useLeave();
  return (
    <Tabs label="Leave views" tabs={[
      { href: "/leave", label: `Leads to approve · ${waitingCount}`, short: `To approve · ${waitingCount}` },
      { href: "/leave/monitor", label: `Staff to monitor · ${openStaffCount}`, short: `To monitor · ${openStaffCount}` },
      { href: "/leave/history", label: "History" },
    ]} />
  );
}

export function OvertimeTabs() {
  const { openClaims } = useWork();
  return <Tabs label="Overtime views" tabs={[{ href: "/overtime", label: `Staff to monitor · ${openClaims}` }, { href: "/overtime/history", label: "History" }]} />;
}

export function AttendanceTabs() {
  const { openIssues } = useWork();
  return (
    <Tabs label="Attendance views" tabs={[
      { href: "/attendance", label: "Daily monitor", short: "Daily" },
      { href: "/attendance/follow-up", label: `Follow-up · ${openIssues}` },
      { href: "/attendance/month-close", label: "Month close" },
    ]} />
  );
}
