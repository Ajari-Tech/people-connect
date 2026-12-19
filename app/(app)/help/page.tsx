import type { Metadata } from "next";
import { Help } from "@/components/help";

export const metadata: Metadata = { title: "Help" };

export default function HelpPage() {
  return <Help />;
}
