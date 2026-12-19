import type { Metadata } from "next";
import { OrganizationSettings } from "@/components/settings";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <OrganizationSettings />;
}
