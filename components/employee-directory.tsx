"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FilterSelect } from "@/components/form";
import { Icon } from "@/components/icon";
import { Avatar, Badge, Button, ButtonLink, PageHeader, tableHead, type BadgeTone } from "@/components/ui";
import { downloadCsv } from "@/lib/csv";
import { departments, employeeStatuses, employeeTypes, type EmployeeStatus } from "@/lib/people";
import { useWork } from "@/lib/work-store";

export const employeeBadge: Record<EmployeeStatus, BadgeTone> = { Active: "success", Probation: "warning", Offboarded: "neutral" };
const PER_PAGE = 8;
const noFilters = { query: "", department: "", status: "", type: "" };

export function EmployeeDirectory() {
  const router = useRouter();
  const { employees } = useWork();
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);

  const change = (patch: Partial<typeof noFilters>) => { setFilters({ ...filters, ...patch }); setPage(0); };
  const q = filters.query.trim().toLowerCase();
  const found = employees.filter((e) =>
    (!q || `${e.name} ${e.title} ${e.email}`.toLowerCase().includes(q)) &&
    (!filters.department || e.department === filters.department) &&
    (!filters.status || e.status === filters.status) &&
    (!filters.type || e.type === filters.type));
  const shown = found.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const filtered = Object.values(filters).some(Boolean);
  const allShown = shown.length > 0 && shown.every((e) => selected.includes(e.id));
  const someShown = shown.some((e) => selected.includes(e.id));
  const toggle = (ids: string[], on: boolean) => setSelected((all) => (on ? [...new Set([...all, ...ids])] : all.filter((id) => !ids.includes(id))));

  function exportList() {
    const rows = selected.length ? employees.filter((e) => selected.includes(e.id)) : found;
    downloadCsv("employees", [["Code", "Name", "Email", "Job title", "Department", "Type", "Status", "Joined"], ...rows.map((e) => [e.code, e.name, e.email, e.title, e.department, e.type, e.status, e.joined])]);
  }

  const headcount = employees.filter((e) => e.status !== "Offboarded").length;
  const offboarded = found.filter((e) => e.status === "Offboarded").length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="All employees"
        description={`${headcount} people across ${departments.length} departments`}
        action={
          <div className="flex gap-3">
            <Button tone="surface" onClick={exportList} disabled={found.length === 0 && selected.length === 0}>{selected.length ? `Export ${selected.length} selected` : "Export"}</Button>
            <ButtonLink href="/add-employee">+ Add employee</ButtonLink>
          </div>
        }
      />

      <div className="flex flex-wrap gap-3">
        <label className="flex h-11 w-full items-center gap-2 rounded-2xl bg-surface px-4 focus-within:outline-2 focus-within:outline-focus sm:w-80">
          <Icon name="search" size={18} />
          <span className="sr-only">Search by name, role or email</span>
          <input type="search" value={filters.query} onChange={(e) => change({ query: e.target.value })} placeholder="Search by name, role or email…" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-2 lg:text-sm" />
        </label>
        <FilterSelect label="Department" options={departments} value={filters.department} onChange={(department) => change({ department })} />
        <FilterSelect label="Status" options={employeeStatuses} value={filters.status} onChange={(status) => change({ status })} />
        <FilterSelect label="Type" options={employeeTypes} value={filters.type} onChange={(type) => change({ type })} />
        {filtered && <Button tone="quiet" onClick={() => change(noFilters)} className="px-3">Clear</Button>}
      </div>

      <section aria-label="Employees" className="rounded-3xl bg-surface px-2 pb-5 pt-3">
        <table className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-1 text-left text-sm">
          <thead className={tableHead}>
            <tr>
              <th scope="col" className="w-12 max-sm:hidden">
                <label className="grid size-11 place-items-center"><input type="checkbox" aria-label="Select everyone on this page" ref={(box) => { if (box) box.indeterminate = someShown && !allShown; }} checked={allShown} onChange={(e) => toggle(shown.map((x) => x.id), e.target.checked)} className="checkbox" /></label>
              </th>
              <th scope="col" className="font-medium max-sm:py-3 max-sm:pl-3 md:w-[38%]">Employee</th>
              <th scope="col" className="font-medium max-md:hidden">Job title</th>
              <th scope="col" className="font-medium max-xl:hidden">Department</th>
              <th scope="col" className="w-28 font-medium sm:w-32">Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((e) => (
              <tr
                key={e.id}
                // The name is the real link, for keyboards and screen readers. The rest of the row follows it for the mouse.
                onClick={(ev) => {
                  if ((ev.target as HTMLElement).closest("a, label") || window.getSelection()?.toString()) return;
                  const href = `/employees/profile?id=${e.id}`;
                  if (ev.metaKey || ev.ctrlKey) window.open(href, "_blank"); else router.push(href);
                }}
                className={`cursor-pointer [&>*]:transition-colors ${selected.includes(e.id) ? "[&>*]:bg-chip" : "hover:[&>*]:bg-chip/60"}`}
              >
                <td className="rounded-l-xl max-sm:hidden">
                  <label className="grid size-11 cursor-pointer place-items-center"><input type="checkbox" aria-label={`Select ${e.name}`} checked={selected.includes(e.id)} onChange={(ev) => toggle([e.id], ev.target.checked)} className="checkbox" /></label>
                </td>
                <th scope="row" className="py-2.5 pr-3 font-medium max-sm:rounded-l-xl max-sm:pl-3">
                  <Link href={`/employees/profile?id=${e.id}`} className="flex items-center gap-3 rounded-xl">
                    <Avatar name={e.name} />
                    <span className="min-w-0">
                      <span className="block truncate">{e.name}</span>
                      <span className="block truncate text-xs font-normal text-ink-2"><span className="max-md:hidden">{e.email}</span><span className="md:hidden">{e.title}</span></span>
                    </span>
                  </Link>
                </th>
                <td className="truncate pr-3 text-ink-2 max-md:hidden">{e.title}</td>
                <td className="truncate pr-3 text-ink-2 max-xl:hidden">{e.department}</td>
                <td className="rounded-r-xl pr-3"><Badge tone={employeeBadge[e.status]}>{e.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {found.length === 0 && (
          <div className="py-12 text-center text-sm">
            <p className="font-medium">No one matches these filters.</p>
            <Button tone="secondary" onClick={() => change(noFilters)} className="mt-4">Clear filters</Button>
          </div>
        )}
        {found.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-3">
            <p role="status" className="text-[13px] text-ink-2">Showing {page * PER_PAGE + 1}–{page * PER_PAGE + shown.length} of {found.length}{offboarded > 0 && `, ${offboarded} offboarded`}</p>
            <div className="flex gap-3">
              <Button tone="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
              <Button tone="secondary" disabled={(page + 1) * PER_PAGE >= found.length} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
