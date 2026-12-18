"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { Avatar, Logo } from "@/components/ui";
import { leaveLabel, managerRequests, navigation, overtimeWaiting, upcomingSections, user, type NavItem } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";

const settings: NavItem = { label: "Settings", href: "/settings", icon: "settings" };

function NavLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const { waitingCount } = useLeave();
  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
  const count = item.count === "leave" ? waitingCount : item.count === "overtime" ? overtimeWaiting.length : 0;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`flex h-11 items-center gap-3 rounded-2xl px-3 text-[15px] font-medium transition-colors ${active ? "bg-brand text-white" : "text-ink-2 hover:bg-subtle hover:text-ink"}`}
    >
      <Icon name={item.icon} tone={active ? "on-dark" : "muted"} size={20} />
      <span className="flex-1">{item.label}</span>
      {count > 0 && (
        <span className={`grid size-6 place-items-center rounded-full text-xs font-semibold ${active ? "bg-white text-brand" : "bg-brand text-white"}`}>
          {count}
          <span className="sr-only"> waiting</span>
        </span>
      )}
    </Link>
  );
}

function SidebarContent() {
  return (
    <>
      <Link href="/dashboard" className="self-start rounded-xl" aria-label="Teamly, go to dashboard"><Logo /></Link>
      <nav aria-label="Main" className="mt-4 flex flex-1 flex-col gap-4">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-1 text-[13px] text-ink-2">{group.title}</p>
            {group.items.map((item) => <NavLink key={item.href} item={item} />)}
          </div>
        ))}
        <div className="mt-auto"><NavLink item={settings} /></div>
      </nav>
      <details className="group relative mt-4">
        <summary className="flex list-none items-center gap-3 rounded-2xl bg-subtle p-3 [&::-webkit-details-marker]:hidden">
          <Avatar name={user.name} className="size-9 bg-surface text-[13px]" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block text-xs text-ink-2">{user.team}</span>
          </span>
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true" className="mr-1 transition-transform group-open:rotate-180">
            <path d="m1.500 1.500 4.500 4.500 4.500-4.500" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <Link href="/login" className="mt-1 flex h-11 items-center rounded-2xl px-4 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink">Sign out</Link>
      </details>
    </>
  );
}

type Hit = { label: string; detail: string; href: string };

function Search() {
  const { staff } = useLeave();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if (e.key === "/" && !typing) { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const all: Hit[] = [
    ...navigation.flatMap((g) => g.items).concat(settings).map((i) => ({ label: i.label, detail: "Page", href: i.href })),
    ...managerRequests.map((r) => ({ label: r.name, detail: leaveLabel(r), href: "/leave" })),
    ...staff.map((r) => ({ label: r.name, detail: leaveLabel(r), href: "/leave/monitor" })),
  ];
  const hits = q ? all.filter((h) => `${h.label} ${h.detail}`.toLowerCase().includes(q)).slice(0, 6) : [];

  return (
    <div
      role="search"
      className="relative ml-auto min-w-0 flex-1 sm:max-w-[360px]"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setQuery(""); }}
      onKeyDown={(e) => { if (e.key === "Escape") setQuery(""); }}
    >
      <label className="flex h-11 items-center gap-2 rounded-2xl bg-subtle px-4 focus-within:outline-2 focus-within:outline-focus">
        <Icon name="search" size={18} />
        <span className="sr-only">Search people, requests and pages</span>
        <input ref={input} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search people, requests, pages…" className="min-w-0 flex-1 bg-transparent text-base text-ellipsis outline-none placeholder:text-ink-2 lg:text-sm [&::-webkit-search-cancel-button]:hidden" />
        <kbd className="hidden rounded-lg bg-surface px-2 py-0.5 font-sans text-xs lg:block">/</kbd>
      </label>
      {q && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 rounded-2xl bg-surface p-2 outline-1 outline-line">
          {hits.length ? hits.map((h) => (
            <Link key={h.href + h.label} href={h.href} onClick={() => setQuery("")} className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-sm hover:bg-subtle">
              <span className="font-medium">{h.label}</span>
              <span className="text-right text-xs text-ink-2">{h.detail}</span>
            </Link>
          )) : <p role="status" className="px-3 py-2.5 text-sm text-ink-2">Nothing matches “{query.trim()}”.</p>}
        </div>
      )}
    </div>
  );
}

function Breadcrumb() {
  const pathname = usePathname();
  const [section, sub] = pathname.split("/").filter(Boolean);
  const title = section === "dashboard" ? "Dashboard" : section === "leave" ? "Leave" : (upcomingSections[section]?.title ?? "Page");
  const page = sub === "monitor" ? "Staff monitoring" : sub === "history" ? "History" : null;
  return (
    <nav aria-label="Breadcrumb" className="hidden flex-1 whitespace-nowrap text-sm sm:block">
      <Link href={page ? `/${section}` : "/dashboard"} className="rounded text-ink-2 hover:text-ink hover:underline">{page ? title : "Home"}</Link>
      <span aria-hidden="true" className="px-2 text-ink-3">/</span>
      <span aria-current="page" className="font-semibold">{page ?? title}</span>
    </nav>
  );
}

const roundButton = "relative grid size-11 shrink-0 place-items-center rounded-full bg-subtle transition-colors hover:bg-tonal";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { waitingCount } = useLeave();
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => { drawer.current?.close(); }, [pathname]);

  return (
    <div className="lg:pl-[280px]">
      <a href="#content" className="sr-only z-30 rounded-xl bg-brand px-4 py-3 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>

      <aside className="fixed inset-y-4 left-4 hidden w-[248px] flex-col overflow-y-auto rounded-3xl bg-surface p-4 lg:flex">
        <SidebarContent />
      </aside>

      <dialog ref={drawer} aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="m-0 h-dvh max-h-none w-[288px] max-w-[85vw] bg-surface text-ink backdrop:bg-brand/50">
        <div className="flex min-h-full flex-col p-4"><SidebarContent /></div>
      </dialog>

      <div className="mx-auto max-w-[1280px] p-4 lg:pr-8">
        <header className="flex items-center gap-2 rounded-3xl bg-surface p-2 lg:pl-5">
          <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Open menu" className={`${roundButton} lg:hidden`}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <Breadcrumb />
          <Search />
          <Link href="/help" aria-label="Help" className={`${roundButton} max-sm:hidden`}><Icon name="help" size={20} /></Link>
          <Link href="/leave" aria-label={waitingCount ? `Notifications, ${waitingCount} leave requests waiting` : "Notifications, nothing new"} className={roundButton}>
            <Icon name="bell" size={20} />
            {waitingCount > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-danger ring-2 ring-subtle" />}
          </Link>
        </header>
        <main id="content" tabIndex={-1} className="pt-6 outline-none lg:pb-4">{children}</main>
      </div>
    </div>
  );
}
