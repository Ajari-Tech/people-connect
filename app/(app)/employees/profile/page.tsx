import type { Metadata } from "next";
import { Suspense } from "react";
import { EmployeeProfile } from "@/components/employee-profile";

export const metadata: Metadata = { title: "Employee profile" };

/** The person comes from `?id=`, so people added during the demo open here too. */
export default function EmployeeProfilePage() {
  return <Suspense fallback={<p role="status" className="p-6 text-sm text-ink-2">Opening profile…</p>}><EmployeeProfile /></Suspense>;
}
