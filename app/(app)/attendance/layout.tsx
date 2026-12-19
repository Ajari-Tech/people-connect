import { AttendanceTabs } from "@/components/tabs";
import { PageHeader } from "@/components/ui";

export default function AttendanceLayout({ children }: LayoutProps<"/attendance">) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Attendance" description="See who is here, fix wrong records, then close the month." />
      <AttendanceTabs />
      {children}
    </div>
  );
}
