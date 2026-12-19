import type { Metadata } from "next";
import { Members } from "@/components/settings";

export const metadata: Metadata = { title: "Members and roles" };

export default function MembersPage() {
  return <Members />;
}
