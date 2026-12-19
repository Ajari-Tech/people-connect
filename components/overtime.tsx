"use client";

import { ListCard, RequestRow, staffWhen, statusBadge } from "@/components/request-parts";
import { StaffMonitor, type MonitorItem } from "@/components/staff-monitor";
import { Button } from "@/components/ui";
import { downloadCsv } from "@/lib/csv";
import { claimLabel } from "@/lib/data";
import { useWork } from "@/lib/work-store";

export function OvertimeExport() {
  const { claims } = useWork();
  return (
    <Button tone="surface" onClick={() => downloadCsv("overtime-claims", [
      ["Name", "Team", "Claim", "Hours", "Date", "Decided by", "Status"],
      ...claims.map((c) => [c.name, c.team, c.kind, c.hours, c.dates, c.lead, c.status]),
    ])}>Export</Button>
  );
}

export function OvertimeMonitor() {
  const { claims, remindClaim, reassignClaim } = useWork();
  const items = claims.map((c): MonitorItem => {
    const adds = c.kind === "Overtime";
    const change = adds ? "Hours added to balance" : "Hours taken from balance";
    return {
      ...c,
      request: claimLabel(c),
      facts: [["Claim", `${c.kind} · ${c.hours} hours`], [adds ? "Worked" : "Day off", c.when], ["Evidence", c.evidence]],
      outcome: c.status === "approved" ? { title: change, note: `${adds ? "+" : "−"}${c.hours} hours` }
        : c.status === "declined" ? { title: "Balance unchanged", note: "No hours were added" }
        : { title: change, note: `After ${c.lead.split(" ")[0]} approves.` },
    };
  });
  return <StaffMonitor title="Staff claims" noun="claims" items={items} remind={remindClaim} reassign={reassignClaim} />;
}

export function OvertimeHistory() {
  const { claims } = useWork();
  const decided = claims.filter((c) => c.decided);
  return (
    <ListCard title="Decided claims" headings={["Employee", "Claim", "Decided by", "Status"]}>
      {decided.map((c) => <RequestRow key={c.id} row={{ name: c.name, team: c.team, request: claimLabel(c), dates: c.dates, third: c.lead, when: staffWhen(c), tone: statusBadge[c.status].tone, status: statusBadge[c.status].label }} />)}
    </ListCard>
  );
}
