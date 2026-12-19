import { AppShell } from "@/components/app-shell";
import { LeaveProvider } from "@/lib/leave-store";
import { WorkProvider } from "@/lib/work-store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <LeaveProvider>
      <WorkProvider><AppShell>{children}</AppShell></WorkProvider>
    </LeaveProvider>
  );
}
