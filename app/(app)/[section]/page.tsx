import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { ButtonLink } from "@/components/ui";
import { upcomingSections } from "@/lib/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(upcomingSections).map((section) => ({ section }));
}

export async function generateMetadata({ params }: PageProps<"/[section]">): Promise<Metadata> {
  return { title: upcomingSections[(await params).section]?.title };
}

export default async function UpcomingPage({ params }: PageProps<"/[section]">) {
  const section = upcomingSections[(await params).section];
  if (!section) notFound();
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-surface px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-chip"><Icon name={section.icon} size={28} /></span>
      <h1 className="text-2xl font-semibold tracking-tight">{section.title}</h1>
      <p className="max-w-sm text-sm text-ink-2">This screen isn’t built yet. Login, Dashboard and Leave are ready to try.</p>
      <ButtonLink href="/dashboard" tone="secondary" className="mt-3">Back to dashboard</ButtonLink>
    </div>
  );
}
