import type { Metadata } from "next";
import { AttendanceDaily } from "@/components/attendance-daily";

export const metadata: Metadata = { title: "Attendance" };

export default function AttendancePage() {
  return <AttendanceDaily />;
}
