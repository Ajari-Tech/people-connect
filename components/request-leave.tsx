"use client";

import { useRef, useState, type FormEvent } from "react";
import { TextArea, TextField } from "@/components/form";
import type { IconName } from "@/components/icon";
import { Avatar, BackLink, Badge, Button, Card, IconChip, PageHeader } from "@/components/ui";
import { user } from "@/lib/data";
import { formatDate, TODAY } from "@/lib/people";
import { useWork } from "@/lib/work-store";

const types: { name: string; note: string; icon: IconName }[] = [
  { name: "Annual", note: "Holidays and personal time", icon: "calendar" },
  { name: "Sick", note: "Doctor’s note after 2 days", icon: "shield" },
  { name: "Unpaid", note: "Not paid, balance stays", icon: "calendar-off" },
  { name: "Special", note: "Wedding, birth or family loss", icon: "users" },
];

/** National holidays left in 2026 that fall on a weekday. */
const holidays = ["2026-08-17", "2026-08-25", "2026-12-25"];
const FIRST_SICK_DAY = "2026-07-08";
const LAST_DAY = "2026-12-31";

function workingDays(from: string, to: string) {
  let count = 0;
  for (let t = Date.parse(from); t <= Date.parse(to); t += 86_400_000) {
    const day = new Date(t);
    if (day.getUTCDay() % 6 && !holidays.includes(day.toISOString().slice(0, 10))) count++;
  }
  return count;
}
const plural = (n: number) => `${n} working ${n === 1 ? "day" : "days"}`;

export function RequestLeave() {
  const { employees, myRequests, submitRequest, cancelRequest } = useWork();
  const [type, setType] = useState("Annual");
  const [from, setFrom] = useState("2026-07-28");
  const [to, setTo] = useState("2026-07-30");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState("");
  const picker = useRef<HTMLInputElement>(null);

  const me = employees.find((e) => e.name === user.name)!;
  const boss = employees.find((e) => e.name === me.lead)!;
  const waiting = (name: string) => myRequests.filter((r) => r.type === name).reduce((n, r) => n + r.days, 0);
  const left: Record<string, number> = { Annual: me.annual - waiting("Annual"), Sick: me.sick - waiting("Sick") };
  const earliest = type === "Sick" ? FIRST_SICK_DAY : TODAY;
  const days = from && to && from <= to && to <= LAST_DAY && from >= FIRST_SICK_DAY ? workingDays(from, to) : 0;

  const errors = {
    from: !from ? "Choose the first day." : from < earliest ? `Choose ${formatDate(earliest)} or later.` : "",
    to: !to ? "Choose the last day." : from && to < from ? "The last day can’t be before the first day." : to > LAST_DAY ? "You can ask for days in 2026 only."
      : from && !days ? "These days are already free, so you don’t need leave."
      : myRequests.some((r) => from <= r.to && to >= r.from) ? "You already asked for leave on these days."
      : left[type] !== undefined && days > left[type] ? `You have ${left[type]} ${type.toLowerCase()} ${left[type] === 1 ? "day" : "days"} left. This request needs ${days}.` : "",
    reason: reason.trim() ? "" : "Write a short reason.",
  };
  const show = (error: string) => (tried && error ? error : undefined);

  function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const first = (["from", "to", "reason"] as const).find((key) => errors[key]);
    if (first) {
      setTried(true);
      document.getElementById(`leave-${first}`)?.focus();
      return;
    }
    submitRequest({ type, days, from, to, reason: reason.trim() });
    setMessage(`Sent to ${boss.name}. You’ll see the answer here.`);
    setReason(""); setNote(""); setFrom(""); setTo(""); setTried(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <BackLink href="/leave">Back to leave</BackLink>
      <PageHeader title="Request leave" description={`Your request goes to ${boss.name}, ${boss.title}.`} />
      <div className="grid grid-cols-1 items-start gap-5 min-[80rem]:grid-cols-[minmax(0,1fr)_380px]">
        <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-6 rounded-3xl bg-surface p-5 sm:p-6">
          <fieldset>
            <legend className="mb-3 font-semibold">Type of leave</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {types.map((t) => (
                <label key={t.name} className={`flex cursor-pointer items-center gap-3 rounded-2xl p-4 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-focus ${type === t.name ? "bg-tonal" : "bg-subtle hover:bg-tonal"}`}>
                  <IconChip name={t.icon} />
                  <span className="min-w-0 flex-1 text-sm"><span className="block font-medium">{t.name}</span><span className="block text-xs text-ink-2">{t.note}</span></span>
                  <input type="radio" name="type" value={t.name} checked={type === t.name} onChange={() => setType(t.name)} className="size-5 accent-brand outline-none" />
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <h2 className="mb-3 font-semibold">Dates</h2>
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <TextField id="leave-from" label="First day" type="date" min={earliest} max={LAST_DAY} value={from} onChange={(e) => { setFrom(e.target.value); if (to && e.target.value > to) setTo(e.target.value); }} error={show(errors.from)} />
              <TextField id="leave-to" label="Last day" type="date" min={from || earliest} max={LAST_DAY} value={to} onChange={(e) => setTo(e.target.value)} error={show(errors.to)} />
            </div>
            <p aria-live="polite" className="mt-3 text-sm text-ink-2">{days > 0 ? <><strong className="font-semibold text-ink">{plural(days)}</strong>, weekends and national holidays not counted</> : "Choose the dates to see how many working days you need."}</p>
          </div>

          <TextArea id="leave-reason" label="Reason" value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Family trip" error={show(errors.reason)} />

          {type === "Sick" && days > 2 && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-subtle p-4">
              <IconChip name="file" />
              <p className="min-w-40 flex-1 text-sm"><span className="block font-medium">Doctor’s note</span><span className="block text-xs text-ink-2 wrap-anywhere">{note || "Needed for more than 2 days. You can send the request first."}</span></p>
              <input ref={picker} type="file" accept=".pdf,.jpg,.jpeg,.png" tabIndex={-1} aria-hidden="true" className="hidden" onChange={(e) => setNote(e.target.files?.[0]?.name ?? "")} />
              <Button tone="secondary" onClick={() => picker.current?.click()}>{note ? "Replace" : "Add file"}</Button>
            </div>
          )}

          <Button type="submit" className="sm:self-start">Submit request</Button>
          <p role="status" className={message ? "text-sm font-medium text-success" : "hidden"}>{message}</p>
        </form>

        <div className="flex min-w-0 flex-col gap-5">
          <Card title="Your balance · 2026">
            <dl className="space-y-4 text-sm">
              {["Annual", "Sick"].map((name) => {
                const after = left[name] - (type === name ? days : 0);
                return (
                  <div key={name} className="flex items-center justify-between gap-3">
                    <dt className="text-ink-2">{name} leave</dt>
                    <dd className="font-semibold">{left[name]}{type === name && days > 0 && after >= 0 ? ` → ${after}` : ""} days</dd>
                  </div>
                );
              })}
            </dl>
          </Card>
          <Card title="Your requests">
            {myRequests.length === 0 ? <p className="text-sm text-ink-2">No open requests. New ones show up here.</p> : (
              <ul className="space-y-5">
                {myRequests.map((r) => (
                  <li key={r.id} className="text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <p><span className="block font-medium">{r.type} leave · {r.days} {r.days === 1 ? "day" : "days"}</span><span className="block text-xs text-ink-2">{r.from === r.to ? formatDate(r.from) : `${formatDate(r.from)} – ${formatDate(r.to)}`}</span></p>
                      <Badge tone="warning">Waiting</Badge>
                    </div>
                    <Button tone="secondary" aria-label={`Cancel ${r.type} leave from ${formatDate(r.from)}`} onClick={() => { cancelRequest(r.id); setMessage(""); }} className="mt-3">Cancel request</Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Who decides">
            <div className="flex items-center gap-3 text-sm"><Avatar name={boss.name} /><p><span className="block font-medium">{boss.name}</span><span className="block text-xs text-ink-2">{boss.title}</span></p></div>
          </Card>
        </div>
      </div>
    </div>
  );
}
