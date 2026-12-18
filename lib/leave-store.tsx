"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { managerRequests, staffRequests, type StaffRequest } from "@/lib/data";

export type Decision = "approved" | "declined";

type LeaveStore = {
  decisions: Record<string, Decision | undefined>;
  decide: (id: string, decision: Decision | undefined) => void;
  waitingCount: number;
  staff: StaffRequest[];
  openStaffCount: number;
  remind: (id: string) => void;
  reassign: (id: string, manager: string) => void;
};

const LeaveContext = createContext<LeaveStore | null>(null);

/** Keeps leave decisions in memory so every screen shows the same counts. Reloading the page resets it. */
export function LeaveProvider({ children }: { children: ReactNode }) {
  const [decisions, setDecisions] = useState<LeaveStore["decisions"]>({});
  const [staff, setStaff] = useState(staffRequests);

  const store = useMemo<LeaveStore>(() => {
    const change = (id: string, patch: Partial<StaffRequest>) =>
      setStaff((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    return {
      decisions,
      decide: (id, decision) => setDecisions((all) => ({ ...all, [id]: decision })),
      waitingCount: managerRequests.filter((r) => !decisions[r.id]).length,
      staff,
      openStaffCount: staff.filter((r) => r.status === "waiting" || r.status === "late").length,
      remind: (id) => change(id, { reminded: "Just now" }),
      reassign: (id, manager) => change(id, { manager, status: "waiting", reminded: undefined }),
    };
  }, [decisions, staff]);

  return <LeaveContext value={store}>{children}</LeaveContext>;
}

export function useLeave() {
  const store = use(LeaveContext);
  if (!store) throw new Error("useLeave must be used inside LeaveProvider");
  return store;
}
