import type { Metadata } from "next";
import { LeaveMonitor } from "@/components/leave-monitor";

export const metadata: Metadata = { title: "Staff monitoring" };

export default function MonitorPage() {
  return <LeaveMonitor />;
}
