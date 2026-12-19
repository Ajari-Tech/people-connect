import { LeaveTabs } from "@/components/tabs";
import { ButtonLink, PageHeader } from "@/components/ui";

export default function LeaveLayout({ children }: LayoutProps<"/leave">) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Leave requests" description="You approve requests from leads. Staff requests are decided by their own lead." action={<ButtonLink href="/request-leave">+ Request leave</ButtonLink>} />
      <LeaveTabs />
      {children}
    </div>
  );
}
