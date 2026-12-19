import type { Metadata } from "next";
import { RequestLeave } from "@/components/request-leave";

export const metadata: Metadata = { title: "Request leave" };

export default function RequestLeavePage() {
  return <RequestLeave />;
}
