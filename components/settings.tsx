"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SelectField, TextField } from "@/components/form";
import { Modal } from "@/components/modal";
import { Avatar, Badge, Button, Card, Logo, Note, tableHead } from "@/components/ui";
import { leads, user } from "@/lib/data";
import { formatDate, TODAY } from "@/lib/people";
import { useWork } from "@/lib/work-store";

const sections = [
  { href: "/settings", label: "General" },
  { href: "/settings/members", label: "Members and roles" },
  { href: "/settings/notifications", label: "Notifications" },
  { href: "/settings/approval-rules", label: "Approval rules" },
];

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Settings" className="rounded-3xl bg-surface p-2">
      <ul className="flex gap-1 max-lg:flex-wrap lg:flex-col">
        {sections.map((s) => {
          const active = pathname === s.href;
          return <li key={s.href}><Link href={s.href} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center rounded-2xl px-4 text-sm font-medium transition-colors ${active ? "bg-brand text-white" : "text-ink-2 hover:bg-subtle hover:text-ink"}`}>{s.label}</Link></li>;
        })}
      </ul>
    </nav>
  );
}

export function OrganizationSettings() {
  const { settings, updateSettings } = useWork();
  const { organization, url, industry, size } = settings;
  const [form, setForm] = useState({ organization, url, industry, size });
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const change = (patch: Partial<typeof form>) => { setForm({ ...form, ...patch }); setSaved(false); };
  const changed = form.organization !== organization || form.url !== url || form.industry !== industry || form.size !== size;

  function save(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!form.organization.trim() || !form.url.trim()) return;
    updateSettings(form);
    setSaved(true);
  }

  return (
    <Card title="Organization profile" description="This information appears across your workspace.">
      <form noValidate onSubmit={save}>
        <div className="mb-5"><Logo /></div>
        <div className="grid items-start gap-x-5 gap-y-4 sm:grid-cols-2">
          <TextField id="org-name" label="Organization name" value={form.organization} onChange={(e) => change({ organization: e.target.value })} error={tried && !form.organization.trim() ? "Enter a name." : undefined} />
          <TextField id="org-url" label="Workspace address" value={form.url} onChange={(e) => change({ url: e.target.value })} error={tried && !form.url.trim() ? "Enter an address." : undefined} />
          <SelectField id="org-industry" label="Industry" options={["Technology", "Education", "Finance", "Retail", "Other"]} value={form.industry} onChange={(e) => change({ industry: e.target.value })} />
          <SelectField id="org-size" label="Company size" options={["1–50", "51–250", "251–1,000", "1,000–5,000", "More than 5,000"]} value={form.size} onChange={(e) => change({ size: e.target.value })} />
        </div>
        <div className="mt-6 flex items-center gap-4"><Button type="submit" disabled={!changed}>Save changes</Button><p role="status" className="text-sm font-medium text-success">{saved && !changed ? "Saved" : ""}</p></div>
      </form>
    </Card>
  );
}

const toggles = [
  { key: "leave", label: "New leave requests", note: "Email admins when someone requests time off." },
  { key: "attendance", label: "Attendance anomalies", note: "Alert the People team about late or missed clock-ins." },
  { key: "onboarding", label: "Onboarding reminders", note: "Nudge leads about pending onboarding tasks." },
  { key: "digest", label: "Weekly digest", note: "A Monday summary of team activity and approvals." },
] as const;

export function NotificationSettings() {
  const { settings, updateSettings } = useWork();
  return (
    <Card title="Notifications" description="Choose what your team gets notified about. Changes are saved right away.">
      <ul className="space-y-2">
        {toggles.map((t) => (
          <li key={t.key}>
            <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4">
              <span className="text-sm"><span className="block font-medium">{t.label}</span><span id={`note-${t.key}`} className="block text-[13px] text-ink-2">{t.note}</span></span>
              <input type="checkbox" role="switch" aria-label={t.label} aria-describedby={`note-${t.key}`} checked={settings[t.key]} onChange={(e) => updateSettings({ [t.key]: e.target.checked })} className="peer sr-only" />
              <span aria-hidden="true" className="flex h-7 w-12 shrink-0 items-center rounded-full bg-ink-3 p-1 transition-colors peer-checked:bg-brand peer-checked:*:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus"><span className="size-5 rounded-full bg-surface transition-transform" /></span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const rules = [
  { type: "Annual leave", extra: "", reminder: "After 24 hours" },
  { type: "Sick leave", extra: "Doctor’s note after 2 days", reminder: "After 24 hours" },
  { type: "Overtime and time off claims", extra: "Staff only", reminder: "After 24 hours", staffOnly: true },
  { type: "Work from home day", extra: "", reminder: "After 12 hours" },
  { type: "Attendance correction", extra: "Leads can’t edit attendance", reminder: "After 24 hours", peopleOnly: true },
];

function AddDelegation({ onClose }: { onClose: () => void }) {
  const { settings, updateSettings } = useWork();
  const [form, setForm] = useState({ from: "", to: "", start: "", end: "" });
  const [error, setError] = useState("");
  const bind = (key: keyof typeof form) => ({ id: `delegation-${key}`, value: form[key], onChange: (e: { target: { value: string } }) => { setForm({ ...form, [key]: e.target.value }); setError(""); } });

  function save(e: FormEvent) {
    e.preventDefault();
    const { from, to, start, end } = form;
    const overlap = (name: string) => settings.delegations.some((d) => d.from === name && start <= d.end && end >= d.start);
    const problem = !from || !to ? "Choose both people." : from === to ? "Choose two different people."
      : !start || !end ? "Choose both dates." : end < start ? "The last day can’t be before the first day." : end < TODAY ? "These dates are in the past."
      : overlap(from) ? `${from} already has a delegation in this period.` : overlap(to) ? `${to} is away in this period.` : "";
    if (problem) { setError(problem); return; }
    updateSettings({ delegations: [...settings.delegations, form].sort((a, b) => a.start.localeCompare(b.start)) });
    onClose();
  }

  return (
    <Modal title="Add delegation" description="New requests go to the replacement during these days." onClose={onClose}>
      <form noValidate onSubmit={save} className="space-y-4">
        <SelectField label="Approver who is away" placeholder="Select lead" options={leads} {...bind("from")} />
        <SelectField label="Replacement" placeholder="Select lead" options={leads.filter((m) => m !== form.from)} {...bind("to")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="First day" type="date" min={TODAY} {...bind("start")} />
          <TextField label="Last day" type="date" min={form.start || TODAY} {...bind("end")} />
        </div>
        <p role="alert" className={error ? "text-[13px] text-danger" : "hidden"}>{error}</p>
        <div className="flex gap-2 pt-2"><Button type="submit" className="flex-1">Add</Button><Button tone="secondary" onClick={onClose} className="flex-1">Cancel</Button></div>
      </form>
    </Modal>
  );
}

export function ApprovalRules() {
  const { settings, updateSettings } = useWork();
  const [adding, setAdding] = useState(false);
  return (
    <>
      <Card title="Approval rules" description="Leads decide for their staff. The People team decides for leads, and is the only one that can change attendance. Leads are not eligible for overtime.">
        <table className="w-full text-left text-sm">
          <thead className={`${tableHead} max-md:hidden`}>
            <tr>{["Request type", "Staff decided by", "Leads decided by", "Reminder"].map((h) => <th key={h} scope="col" className="pb-3 pr-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="max-md:space-y-3 max-md:block">
            {rules.map((r) => (
              <tr key={r.type} className="max-md:block max-md:rounded-2xl max-md:bg-subtle max-md:p-4">
                <th scope="row" className="py-3 pr-3 font-medium max-md:block max-md:pb-1 max-md:pt-0">{r.type}{r.extra && <span className="block text-xs font-normal text-ink-2">{r.extra}</span>}</th>
                <td className="pr-3 text-ink-2 max-md:block"><span className="md:hidden">Staff: </span>{r.peopleOnly ? "People team" : "Direct lead"}</td>
                <td className="pr-3 text-ink-2 max-md:block"><span className="md:hidden">Leads: </span>{r.staffOnly ? "Not eligible" : "People team"}</td>
                <td className="text-ink-2 max-md:block"><span className="md:hidden">Reminder: </span>{r.reminder}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="Reminders and escalation" description="So no request waits forever.">
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <SelectField id="escalate" label="Show as late to the People team after" options={["24 hours", "48 hours", "72 hours"]} value={settings.escalateAfter} onChange={(e) => updateSettings({ escalateAfter: e.target.value })} />
          <p className="text-sm"><span className="mb-2 block text-[13px] font-medium text-ink-2">Approve automatically</span><span className="flex h-12 items-center rounded-2xl bg-subtle px-4">Never, a person always decides</span></p>
        </div>
      </Card>

      <Card title="Delegations" description="Approvers on leave hand over to someone else." action={<Button tone="secondary" onClick={() => setAdding(true)}>Add delegation</Button>}>
        {settings.delegations.length === 0 && <p className="text-sm text-ink-2">No delegations planned.</p>}
        <ul className="space-y-3">
          {settings.delegations.map((d) => {
            const active = d.start <= TODAY && d.end >= TODAY;
            return (
              <li key={`${d.from}${d.start}`} className="flex flex-wrap items-center gap-3 rounded-2xl bg-subtle p-4 text-sm">
                <span aria-hidden="true" className="flex -space-x-2"><Avatar name={d.from} /><Avatar name={d.to} /></span>
                <p className="min-w-40 flex-1"><span className="block font-medium">{d.from} <span aria-hidden="true">→</span><span className="sr-only">hands over to</span> {d.to}</span><span className="block text-xs text-ink-2">{formatDate(d.start)} – {formatDate(d.end)}</span></p>
                <Badge tone={active ? "success" : "info"}>{active ? "Active now" : "Scheduled"}</Badge>
                <Button tone="quiet" aria-label={`Remove delegation from ${d.from} to ${d.to}`} onClick={() => updateSettings({ delegations: settings.delegations.filter((x) => x !== d) })} className="px-3">Remove</Button>
              </li>
            );
          })}
        </ul>
      </Card>
      <Note>You can also reassign one waiting request from the monitoring pages in Leave and Overtime.</Note>
      {adding && <AddDelegation onClose={() => setAdding(false)} />}
    </>
  );
}

const roleNotes: Record<string, string> = {
  Owner: "Everything, including roles",
  Admin: "Approve, monitor, change attendance and settings",
  Editor: "Add and edit employees",
  Viewer: "Read only",
};

export function Members() {
  const { settings, updateSettings, employees } = useWork();
  return (
    <>
      <Card title="Members and roles" description="People who can open this People workspace. Everyone else uses the employee app.">
        <ul className="space-y-4">
          {Object.entries(settings.roles).map(([name, role]) => {
            const fixed = role === "Owner" || name === user.name;
            return (
              <li key={name} className="grid items-center gap-x-4 gap-y-2 text-sm sm:grid-cols-[minmax(0,1fr)_200px]">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={name} />
                  <p className="min-w-0"><span className="block truncate font-medium">{name}{name === user.name && " (you)"}</span><span className="block truncate text-xs text-ink-2">{employees.find((e) => e.name === name)?.title}</span></p>
                </div>
                {fixed
                  ? <p className="flex h-12 items-center rounded-2xl bg-subtle px-4 text-ink-2">{role}</p>
                  : <div className="[&_label]:sr-only"><SelectField id={`role-${name.replace(" ", "-")}`} label={`Role of ${name}`} options={["Admin", "Editor", "Viewer"]} value={role} onChange={(e) => updateSettings({ roles: { ...settings.roles, [name]: e.target.value } })} /></div>}
              </li>
            );
          })}
        </ul>
      </Card>
      <Card title="What each role can do">
        <dl className="grid gap-4 sm:grid-cols-2">
          {Object.entries(roleNotes).map(([role, note]) => <div key={role} className="text-sm"><dt className="font-medium">{role}</dt><dd className="text-[13px] text-ink-2">{note}</dd></div>)}
        </dl>
      </Card>
      <Note>Only the owner can change the owner’s role, and you can’t change your own.</Note>
    </>
  );
}
