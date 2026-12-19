"use client";

import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { employeeBadge } from "@/components/employee-directory";
import { SelectField, TextField } from "@/components/form";
import { Icon } from "@/components/icon";
import { Modal } from "@/components/modal";
import { statusBadge } from "@/components/request-parts";
import { Avatar, BackLink, Badge, Button, ButtonLink, Card, chipClass, IconChip, Note } from "@/components/ui";
import { leaveLabel, leadRequests, type StaffStatus } from "@/lib/data";
import { useLeave } from "@/lib/leave-store";
import { documentTypes, formatDate, isLead, offices, type Employee } from "@/lib/people";
import { useWork } from "@/lib/work-store";

const views = ["Overview", "Documents", "Time off"] as const;

function Details({ items, columns = false }: { items: [label: string, value: string][]; columns?: boolean }) {
  return (
    <dl className={columns ? "grid gap-x-8 gap-y-4 sm:grid-cols-2" : "space-y-4"}>
      {items.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs uppercase tracking-wide text-ink-2">{label}</dt><dd className="mt-1 text-sm wrap-anywhere">{value}</dd></div>)}
    </dl>
  );
}

function Balance({ label, left, total, look, bar }: { label: string; left: number; total: number; look: string; bar: string }) {
  return (
    <li className={`rounded-2xl p-4 ${look}`}>
      <p className="text-[13px] font-medium">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-ink">{left}</p>
      <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-surface"><div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(100, (left / total) * 100)}%` }} /></div>
      <p className="mt-2 text-[13px] text-ink-2">of {total} days left</p>
    </li>
  );
}

function EditProfile({ person, onClose }: { person: Employee; onClose: () => void }) {
  const { updateEmployee } = useWork();
  const [title, setTitle] = useState(person.title);
  const [phone, setPhone] = useState(person.phone);
  const [office, setOffice] = useState(person.office);
  const [tried, setTried] = useState(false);
  const error = tried && !title.trim() ? "Enter a job title." : undefined;
  return (
    <Modal title="Edit profile" description={person.name} onClose={onClose}>
      <form noValidate className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!title.trim()) return;
        updateEmployee(person.id, { title: title.trim(), phone: phone.trim(), office });
        onClose();
      }}>
        <TextField id="edit-title" label="Job title" value={title} onChange={(e) => setTitle(e.target.value)} error={error} />
        <TextField id="edit-phone" label="Phone number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <SelectField id="edit-office" label="Work location" options={offices} value={office} onChange={(e) => setOffice(e.target.value)} />
        <div className="flex gap-2 pt-2"><Button type="submit" className="flex-1">Save changes</Button><Button tone="secondary" onClick={onClose} className="flex-1">Cancel</Button></div>
      </form>
    </Modal>
  );
}

/** Leave requests of this person, and the annual balance after any approval made in this demo. */
function usePersonLeave(person: Employee | undefined) {
  const { decisions, staff } = useLeave();
  if (!person) return { requests: [], annual: 0 };
  const asLead = leadRequests.filter((r) => r.name === person.name);
  const requests: { id: string; label: string; dates: string; status: StaffStatus }[] = [
    ...asLead.map((r) => ({ id: r.id, label: leaveLabel(r), dates: r.dates, status: decisions[r.id] ?? ("waiting" as const) })),
    ...staff.filter((r) => r.name === person.name).map((r) => ({ id: r.id, label: leaveLabel(r), dates: r.dates, status: r.status })),
  ];
  const used = asLead.filter((r) => r.type === "Annual" && decisions[r.id] === "approved").reduce((n, r) => n + r.days, 0);
  return { requests, annual: person.annual - used };
}

export function EmployeeProfile() {
  const id = useSearchParams().get("id");
  const { employees } = useWork();
  const person = employees.find((e) => e.id === id);
  const { requests, annual } = usePersonLeave(person);
  const [view, setView] = useState<(typeof views)[number]>("Overview");
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!person) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-surface px-6 py-16 text-center">
        <IconChip name="users" />
        <h1 className="text-2xl font-semibold tracking-tight">We can’t find this person</h1>
        <p className="max-w-sm text-sm text-ink-2">People you add in the demo disappear when the page reloads.</p>
        <ButtonLink href="/employees" tone="secondary" className="mt-3">Back to employees</ButtonLink>
      </div>
    );
  }

  const lead = employees.find((e) => e.name === person.lead);
  const isNew = person.joined >= "2026-01-01";
  const entitlement = isNew ? Math.max(5, person.annual) : 12;
  const timeOff = (
    <Card title="Time off balance · 2026">
      <ul className="grid gap-4 sm:grid-cols-2">
        <Balance label="Annual leave" left={annual} total={entitlement} look="bg-linear-to-tr from-tonal to-subtle text-info" bar="bg-blue" />
        <Balance label="Sick leave" left={person.sick} total={10} look="bg-linear-to-tr from-warning-subtle to-[#fffaeb] text-warning" bar="bg-warning" />
      </ul>
    </Card>
  );

  const tabs: Record<(typeof views)[number], ReactNode> = {
    Overview: (
      <>
        <Card title="Employment details">
          <Details columns items={[["Department", person.department], ["Job title", person.title], ["Level", person.level], ["Start date", formatDate(person.joined)], ["Contract", person.type], ["Work location", person.office]]} />
        </Card>
        {timeOff}
      </>
    ),
    Documents: (
      <Card title="Documents" description="Only the People team can open these files.">
        <ul className="space-y-4">
          {documentTypes.map((d) => {
            const missing = person.missingDocuments.includes(d.id);
            return (
              <li key={d.id} className="flex items-center gap-3">
                <IconChip name={d.icon} />
                <span className="min-w-0 flex-1 text-sm"><span className="block truncate font-medium">{d.label}</span><span className="block text-xs text-ink-2">{d.required ? "Required" : "Optional"}</span></span>
                <Badge tone={missing ? (d.required ? "warning" : "neutral") : "success"}>{missing ? "Missing" : "On file"}</Badge>
              </li>
            );
          })}
        </ul>
      </Card>
    ),
    "Time off": (
      <>
        {timeOff}
        <Card title="Requests">
          {requests.length ? (
            <ul className="space-y-4">
              {requests.map((r) => <li key={r.id} className="flex items-center justify-between gap-3 text-sm"><span><span className="block font-medium">{r.label}</span><span className="block text-xs text-ink-2">{r.dates}</span></span><Badge tone={statusBadge[r.status].tone}>{statusBadge[r.status].label}</Badge></li>)}
            </ul>
          ) : <p className="text-sm text-ink-2">No leave requests this month.</p>}
        </Card>
      </>
    ),
  };

  return (
    <div className="flex flex-col gap-5">
      <BackLink href="/employees">Back to employees</BackLink>

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-surface p-5 sm:p-6">
        <div className="flex min-w-0 flex-wrap items-center gap-5">
          <Avatar name={person.name} className="size-18 text-2xl" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h1 className="text-2xl font-semibold tracking-tight wrap-anywhere">{person.name}</h1><Badge tone={employeeBadge[person.status]}>{person.status}</Badge></div>
            <p className="mt-1 text-sm text-ink-2">{person.title} · {person.department}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">
              <li className="flex items-center gap-1.5"><Icon name="card" size={16} />{person.code}</li>
              <li className="flex items-center gap-1.5"><Icon name="clock" size={16} />Joined {formatDate(person.joined)}</li>
              <li className="flex items-center gap-1.5"><Icon name="pin" size={16} />{person.office}</li>
            </ul>
          </div>
        </div>
        <div className="flex gap-3">
          <Button tone="secondary" onClick={() => navigator.clipboard.writeText(person.email).then(() => setCopied(true), () => setCopied(false))}><span aria-live="polite">{copied ? "Email copied" : "Copy email"}</span></Button>
          <Button onClick={() => setEditing(true)}>Edit profile</Button>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card title="Contact information">
          <Details items={[["Email", person.email], ["Phone", person.phone || "Not added"], ["Reports to", lead ? `${lead.name} · ${lead.title}` : person.lead], ["Office", person.office], ["Employee type", person.type], ["Overtime", isLead(person.name) ? "Not eligible, leads a team" : "Eligible"]]} />
        </Card>
        <div className="flex min-w-0 flex-col gap-5">
          <div role="group" aria-label="Profile views" className="flex max-w-full self-start overflow-x-auto rounded-full bg-surface p-1">
            {views.map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`${chipClass(view === v, "")} -outline-offset-2`}>{v}</button>)}
          </div>
          {tabs[view]}
          {person.status === "Offboarded" && <Note>This person has left. Their records are kept read-only for audit.</Note>}
        </div>
      </div>
      {editing && <EditProfile person={person} onClose={() => setEditing(false)} />}
    </div>
  );
}
