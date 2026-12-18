import { LeaveTabs } from "@/components/leave-parts";
import { ButtonLink, PageHeader } from "@/components/ui";

export default function LeaveLayout({ children }: LayoutProps<"/leave">) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Leave requests" description="You approve requests from managers. Staff requests are decided by their own manager." action={<ButtonLink href="/request-leave">+ Request leave</ButtonLink>} />
      <LeaveTabs />
      {children}
    </div>
  );
}
