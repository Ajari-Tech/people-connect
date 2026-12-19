import type { Metadata } from "next";
import { OvertimeHistory } from "@/components/overtime";

export const metadata: Metadata = { title: "Overtime history" };

export default function OvertimeHistoryPage() {
  return <OvertimeHistory />;
}
