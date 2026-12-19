import { SettingsNav } from "@/components/settings";
import { PageHeader } from "@/components/ui";

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Workspace settings" description="Manage your organization, team and preferences." />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <SettingsNav />
        <div className="flex min-w-0 flex-col gap-5">{children}</div>
      </div>
    </div>
  );
}
