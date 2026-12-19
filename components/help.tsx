"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { Button, ButtonLink, Card, PageHeader } from "@/components/ui";

const topics = [
  {
    title: "Leave and overtime",
    items: [
      { q: "Whose requests do I approve?", a: "You approve leave from leads. Staff requests are decided by their own lead, and you can follow each step.", href: "/leave", link: "Open leave" },
      { q: "A lead hasn’t answered a staff request. What can I do?", a: "Open Staff to monitor, choose the request, then send a reminder or reassign it to another lead.", href: "/leave/monitor", link: "Open monitoring" },
      { q: "Can leads claim overtime?", a: "No. Overtime and time off claims are for staff only. Their lead decides, and you can follow each step.", href: "/overtime", link: "Open overtime" },
      { q: "I approved the wrong request. Can I undo it?", a: "Yes. Open the request again and choose Undo. It goes back to waiting.", href: "/leave", link: "Open leave" },
      { q: "How do I ask for my own leave?", a: "Use Request leave. Your request goes to the Head of People, because you can’t approve your own.", href: "/request-leave", link: "Request leave" },
    ],
  },
  {
    title: "Attendance",
    items: [
      { q: "What happens when the face scan fails?", a: "After 3 tries the person shows up under Follow-up. Reset their face data there, then they can scan again.", href: "/attendance/follow-up", link: "Open follow-up" },
      { q: "When does someone count as late?", a: "After 09:15. Choose Late in the daily monitor to see who it was.", href: "/attendance", link: "Open daily monitor" },
      { q: "Who fixes a wrong attendance record?", a: "Only the People team. Find the record under Follow-up, then accept the suggestion or change it. You can ask the lead what happened first. Leads can’t edit attendance.", href: "/attendance/follow-up", link: "Open follow-up" },
      { q: "Why can’t I close the month?", a: "Every open record needs a decision first. Month close shows how many are left.", href: "/attendance/month-close", link: "Open month close" },
      { q: "I closed the month too early. Can I open it again?", a: "Yes. Choose Reopen under Month close, change the record, then close the month again.", href: "/attendance/month-close", link: "Open month close" },
    ],
  },
  {
    title: "Employees and settings",
    items: [
      { q: "Which documents does a new employee need?", a: "ID card (KTP), tax number (NPWP), signed contract and bank account book. The BPJS card and diploma are optional. You can create the employee first.", href: "/add-employee", link: "Add employee" },
      { q: "Who can approve requests and change settings?", a: "Owners and admins. Editors can add and edit employees, and viewers can only read.", href: "/settings/members", link: "Open roles" },
    ],
  },
];

export function Help() {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = topics
    .map((t) => ({ ...t, items: t.items.filter((i) => words.every((w) => `${t.title} ${i.q} ${i.a}`.toLowerCase().includes(w))) }))
    .filter((t) => t.items.length);
  const count = found.reduce((n, t) => n + t.items.length, 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Help" description="Short answers for the People team." />
      <label className="flex h-12 items-center gap-3 rounded-2xl bg-surface px-4 focus-within:outline-2 focus-within:outline-focus">
        <Icon name="search" size={20} />
        <span className="sr-only">Search help</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search, for example “face scan”" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-2 lg:text-sm" />
      </label>
      <p role="status" className="sr-only">{words.length ? `${count} ${count === 1 ? "answer" : "answers"} found` : ""}</p>

      {count === 0 && (
        <Card><div className="py-6 text-center text-sm"><p className="font-medium">No answer found for “{query.trim()}”.</p><Button tone="secondary" onClick={() => setQuery("")} className="mt-4">Show all answers</Button></div></Card>
      )}
      {found.map((t) => (
        <Card key={t.title} title={t.title}>
          <ul className="space-y-2">
            {t.items.map((i) => (
              <li key={i.q}>
                <details className="group rounded-2xl bg-subtle">
                  <summary className="flex min-h-12 list-none items-center justify-between gap-4 rounded-2xl px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                    {i.q}
                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180"><path d="m1.500 1.500 4.500 4.500 4.500-4.500" stroke="var(--color-blue)" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </summary>
                  <div className="px-4 pb-2 text-sm text-ink-2">
                    <p className="max-w-prose">{i.a}</p>
                    <Link href={i.href} className="inline-flex min-h-11 items-center rounded-lg text-[13px] font-semibold text-brand hover:underline">{i.link}</Link>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </Card>
      ))}

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-priority p-6 text-white">
        <div><h2 className="text-lg font-semibold">New here?</h2><p className="mt-1 text-sm text-[#e8efff]">Start with the requests that wait for you today.</p></div>
        <ButtonLink href="/dashboard" tone="surface">Go to dashboard</ButtonLink>
      </section>
    </div>
  );
}
