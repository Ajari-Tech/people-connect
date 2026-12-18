"use client";

import { ListCard, RequestRow, staffWhen, statusBadge, type Row } from "@/components/leave-parts";
import { leaveLabel, managerRequests, user } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";

export function LeaveHistory() {
  const { decisions, staff } = useLeave();
  const rows: Row[] = [
    ...managerRequests.flatMap((r) => {
      const decision = decisions[r.id];
      if (!decision) return [];
      return [{ name: r.name, team: r.team, request: leaveLabel(r), dates: r.dates, third: user.name, when: "Today", tone: statusBadge[decision].tone, status: statusBadge[decision].label }];
    }),
    ...staff.filter((r) => r.decided).map((r) => ({ name: r.name, team: r.team, request: leaveLabel(r), dates: r.dates, third: r.manager, when: staffWhen(r), tone: statusBadge[r.status].tone, status: statusBadge[r.status].label })),
  ];
  return (
    <ListCard title="Decided requests" headings={["Employee", "Request", "Decided by", "Status"]}>
      {rows.map((row) => <RequestRow key={row.name} row={row} />)}
    </ListCard>
  );
}
