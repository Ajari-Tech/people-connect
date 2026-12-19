import type { Metadata } from "next";
import { MonthClose } from "@/components/month-close";

export const metadata: Metadata = { title: "Month close" };

export default function MonthClosePage() {
  return <MonthClose />;
}
