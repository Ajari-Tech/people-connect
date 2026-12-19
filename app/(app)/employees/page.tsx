import type { Metadata } from "next";
import { EmployeeDirectory } from "@/components/employee-directory";

export const metadata: Metadata = { title: "Employees" };

export default function EmployeesPage() {
  return <EmployeeDirectory />;
}
