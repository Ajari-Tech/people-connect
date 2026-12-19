import type { Metadata } from "next";
import { Suspense } from "react";
import { AttendanceFollowUp } from "@/components/attendance-follow-up";

export const metadata: Metadata = { title: "Attendance follow-up" };

/** `?id=` opens one issue, for example from the daily monitor. */
export default function FollowUpPage() {
  return <Suspense fallback={<p role="status" className="p-6 text-sm text-ink-2">Opening follow-up…</p>}><AttendanceFollowUp /></Suspense>;
}
