import type { Metadata } from "next";
import { AddEmployee } from "@/components/add-employee";

export const metadata: Metadata = { title: "Add employee" };

export default function AddEmployeePage() {
  return <AddEmployee />;
}
