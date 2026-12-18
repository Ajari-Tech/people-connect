import type { Metadata } from "next";
import { LeaveHistory } from "@/components/leave-history";

export const metadata: Metadata = { title: "Leave history" };

export default function HistoryPage() {
  return <LeaveHistory />;
}
