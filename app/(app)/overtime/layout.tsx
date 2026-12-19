import { OvertimeExport } from "@/components/overtime";
import { OvertimeTabs } from "@/components/tabs";
import { PageHeader } from "@/components/ui";

export default function OvertimeLayout({ children }: LayoutProps<"/overtime">) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Overtime claims" description="Staff claims are decided by their own lead. Leads are not eligible for overtime." action={<OvertimeExport />} />
      <OvertimeTabs />
      {children}
    </div>
  );
}
