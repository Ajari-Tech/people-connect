import { AppShell } from "@/components/app-shell";
import { LeaveProvider } from "@/lib/leave-store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <LeaveProvider>
      <AppShell>{children}</AppShell>
    </LeaveProvider>
  );
}
