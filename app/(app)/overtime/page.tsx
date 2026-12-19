import type { Metadata } from "next";
import { OvertimeMonitor } from "@/components/overtime";

export const metadata: Metadata = { title: "Overtime" };

export default function OvertimePage() {
  return <OvertimeMonitor />;
}
