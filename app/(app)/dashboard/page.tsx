import type { Metadata } from "next";
import { AttendanceChart } from "@/components/attendance-chart";
import { DashboardStats } from "@/components/dashboard-stats";
import { PriorityCard } from "@/components/priority-card";
import { RecentRequests } from "@/components/recent-requests";
import { PageHeader } from "@/components/ui";
import { user } from "@/lib/data";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <PageHeader title={`Good morning, ${user.firstName}`} description="Here’s what’s happening across your team today." />

      <DashboardStats />

      <div className="grid grid-cols-1 gap-5 min-[80rem]:grid-cols-[minmax(0,1fr)_360px]">
        <AttendanceChart />
        <PriorityCard />
      </div>

      <RecentRequests />
    </div>
  );
}
