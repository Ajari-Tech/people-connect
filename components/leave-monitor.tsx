"use client";

import { StaffMonitor, type MonitorItem } from "@/components/staff-monitor";
import { leaveLabel } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";

export function LeaveMonitor() {
  const { staff, remind, reassign } = useLeave();
  const items = staff.map((r): MonitorItem => {
    const open = r.status === "waiting" || r.status === "late";
    return {
      ...r,
      request: leaveLabel(r),
      facts: [
        ["Leave", `${r.type} · ${r.days} ${r.days === 1 ? "day" : "days"}`],
        ["Dates", `${r.dates}, 2026`],
        [open && r.balance.includes("→") ? "Balance if approved" : "Annual balance", r.balance],
      ],
      outcome: open
        ? { title: "Balance updates", note: `After ${r.lead.split(" ")[0]} decides.` }
        : { title: r.status === "approved" ? "Balance updated" : "Balance unchanged", note: r.balance },
    };
  });
  return <StaffMonitor title="Staff requests" noun="leave" items={items} remind={remind} reassign={reassign} />;
}
