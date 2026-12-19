"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { Avatar, Logo } from "@/components/ui";
import { leaveLabel, leadRequests, navigation, pages, user, type NavItem } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";
import { toggleSidebar, useSidebarMini } from "@/lib/sidebar";
import { useWork } from "@/lib/work-store";

const settings: NavItem = { label: "Settings", href: "/settings", icon: "settings" };

/** In the narrow sidebar the label becomes a tooltip. It is fixed, so the scrolling sidebar can't cut it off. */
const tooltip = "mini:pointer-events-none mini:fixed mini:left-[100px] mini:top-(--tip) mini:z-30 mini:-translate-y-1/2 mini:rounded-xl mini:bg-brand mini:px-3 mini:py-2 mini:text-[13px] mini:text-white mini:opacity-0 mini:transition-opacity mini:group-hover:opacity-100 mini:group-focus-visible:opacity-100";
function placeTooltip(e: { currentTarget: HTMLElement }) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--tip", `${box.top + box.height / 2}px`);
}

function NavLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const { waitingCount } = useLeave();
  const { openIssues } = useWork();
  const active = (pages[pathname]?.parent ?? pathname) === item.href;
  const count = item.count === "leave" ? waitingCount : item.count === "attendance" ? openIssues : 0;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onPointerEnter={placeTooltip}
      onFocus={placeTooltip}
      className={`group relative flex h-11 items-center mini:justify-center mini:px-0 gap-3 rounded-2xl px-3 text-[15px] font-medium transition-colors ${active ? "bg-brand text-white" : "text-ink-2 hover:bg-subtle hover:text-ink"}`}
    >
      <Icon name={item.icon} tone={active ? "on-dark" : "muted"} size={20} />
      <span className={`flex-1 whitespace-nowrap ${tooltip}`}>{item.label}</span>
      {count > 0 && (
        <span className={`grid size-6 place-items-center rounded-full text-xs font-semibold mini:absolute mini:-right-1 mini:-top-1 mini:size-5 mini:bg-blue mini:text-[11px] mini:text-white mini:ring-2 mini:ring-surface ${active ? "bg-white text-brand" : "bg-brand text-white"}`}>
          {count}
          <span className="sr-only"> waiting</span>
        </span>
      )}
    </Link>
  );
}

/** Only on large screens. On phones the sidebar is a drawer with its own way to close. */
function SidebarToggle() {
  const mini = useSidebarMini();
  const label = mini ? "Expand sidebar" : "Collapse sidebar";
  return (
    <button type="button" onClick={toggleSidebar} aria-label={label} title={label} className="grid size-11 shrink-0 place-items-center rounded-2xl text-ink-2 transition-colors hover:bg-subtle hover:text-ink max-lg:hidden">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2.500" y="3.500" width="15" height="13" rx="3.500" stroke="currentColor" strokeWidth="1.600" />
        <path d="M7.500 3.500v13" stroke="currentColor" strokeWidth="1.600" />
        <path d={mini ? "m11.500 8 2 2-2 2" : "m13.500 8-2 2 2 2"} stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function SidebarContent() {
  const account = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (e: Event) => {
      const box = account.current;
      if (box?.open && (e instanceof KeyboardEvent ? e.key === "Escape" : !box.contains(e.target as Node))) box.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, []);

  return (
    <>
      <div className="flex items-center justify-between gap-2 mini:flex-col">
        <Link href="/dashboard" className="rounded-xl" aria-label="Teamly, go to dashboard"><Logo /></Link>
        <SidebarToggle />
      </div>
      <nav aria-label="Main" className="mt-4 flex flex-1 flex-col gap-4">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="whitespace-nowrap px-3 pb-1 text-[13px] text-ink-2 mini:sr-only">{group.title}</p>
            {group.items.map((item) => <NavLink key={item.href} item={item} />)}
          </div>
        ))}
        <div className="mt-auto"><NavLink item={settings} /></div>
      </nav>
      <details ref={account} className="group relative mt-4">
        <summary className="flex list-none items-center gap-3 rounded-2xl bg-subtle p-3 mini:justify-center mini:rounded-full mini:p-1 [&::-webkit-details-marker]:hidden">
          <Avatar name={user.name} />
          <span className="min-w-0 flex-1 whitespace-nowrap mini:sr-only">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block text-xs text-ink-2">{user.team}</span>
          </span>
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true" className="mr-1 transition-transform group-open:rotate-180 mini:hidden">
            <path d="m1.500 1.500 4.500 4.500 4.500-4.500" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <Link href="/login" className="mt-1 flex h-11 items-center rounded-2xl px-4 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink mini:fixed mini:bottom-8 mini:left-[100px] mini:z-30 mini:mt-0 mini:bg-surface mini:px-5 mini:outline-1 mini:outline-line">Sign out</Link>
      </details>
    </>
  );
}

type Hit = { label: string; detail: string; href: string };

function Search() {
  const { staff } = useLeave();
  const { employees } = useWork();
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
    ...Object.entries(pages).filter(([href]) => href !== "/employees/profile").map(([href, p]) => ({ label: p.title, detail: p.parent ? `${pages[p.parent].title} page` : "Page", href })),
    ...employees.map((e) => ({ label: e.name, detail: e.title, href: `/employees/profile?id=${e.id}` })),
    ...leadRequests.map((r) => ({ label: r.name, detail: leaveLabel(r), href: "/leave" })),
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
  const page = pages[pathname];
  const parent = page?.parent;
  return (
    <nav aria-label="Breadcrumb" className="hidden flex-1 whitespace-nowrap text-sm sm:block">
      <Link href={parent ?? "/dashboard"} className="rounded text-ink-2 hover:text-ink hover:underline">{parent ? pages[parent].title : "Home"}</Link>
      <span aria-hidden="true" className="px-2 text-ink-3">/</span>
      <span aria-current="page" className="font-semibold">{page?.title ?? "Page"}</span>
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
    <div className="transition-[padding] duration-200 lg:pl-[280px] mini:pl-[108px]">
      <a href="#content" className="sr-only z-30 rounded-xl bg-brand px-4 py-3 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>

      <aside className="fixed inset-y-4 left-4 hidden w-[248px] flex-col overflow-y-auto overflow-x-hidden rounded-3xl bg-surface p-4 transition-[width] duration-200 lg:flex mini:w-[76px]">
        <SidebarContent />
      </aside>

      <dialog ref={drawer} aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="m-0 h-dvh max-h-none w-[288px] max-w-[85vw] bg-surface text-ink backdrop:bg-brand/50">
        <div className="flex min-h-full flex-col p-4"><SidebarContent /></div>
      </dialog>

      <div className="mx-auto max-w-[1280px] p-4 lg:pr-8 mini:max-w-[1400px]">
        <header className="flex items-center gap-2 rounded-3xl bg-surface p-2 lg:pl-5">
          <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Open menu" className={`${roundButton} lg:hidden`}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <Breadcrumb />
          <Search />
          <Link href="/help" aria-label="Help" className={`${roundButton} max-sm:hidden`}><Icon name="help" size={20} /></Link>
          <Link href="/leave" aria-label={waitingCount ? `Notifications, ${waitingCount} requests waiting` : "Notifications, nothing new"} className={roundButton}>
            <Icon name="bell" size={20} />
            {waitingCount > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-danger ring-2 ring-subtle" />}
          </Link>
        </header>
        <main id="content" tabIndex={-1} className="pt-6 outline-none lg:pb-4">{children}</main>
      </div>
    </div>
  );
}
