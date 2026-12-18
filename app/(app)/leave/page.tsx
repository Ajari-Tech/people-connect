import type { Metadata } from "next";
import { LeaveApprovals } from "@/components/leave-approvals";

export const metadata: Metadata = { title: "Leave" };

export default function LeavePage() {
  return <LeaveApprovals />;
}
