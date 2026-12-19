import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { initialsOf } from "@/lib/data";

const buttonBase =
  "inline-flex min-h-11 items-center justify-center rounded-2xl px-5 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-60";
const buttonTone = {
  primary: "bg-brand text-white enabled:hover:bg-brand-hover [a&]:hover:bg-brand-hover",
  secondary: "bg-tonal text-brand enabled:hover:bg-tonal-hover [a&]:hover:bg-tonal-hover",
  /** For buttons that sit directly on the page background. */
  surface: "bg-surface text-ink enabled:hover:bg-tonal [a&]:hover:bg-tonal",
  quiet: "text-ink-2 enabled:hover:bg-subtle enabled:hover:text-ink [a&]:hover:bg-subtle [a&]:hover:text-ink",
};
type Tone = keyof typeof buttonTone;

export function Button({ tone = "primary", className = "", type = "button", ...props }: ComponentProps<"button"> & { tone?: Tone }) {
  return <button type={type} className={`${buttonBase} ${buttonTone[tone]} ${className}`} {...props} />;
}

export function ButtonLink({ tone = "primary", className = "", ...props }: ComponentProps<typeof Link> & { tone?: Tone }) {
  return <Link className={`${buttonBase} ${buttonTone[tone]} ${className}`} {...props} />;
}

const badgeTone = {
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-subtle text-danger",
  info: "bg-info-subtle text-info",
  neutral: "bg-line text-ink-2",
};
export type BadgeTone = keyof typeof badgeTone;

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium ${badgeTone[tone]}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  );
}

export function Avatar({ name, className = "size-9 text-[13px]" }: { name: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-tonal font-semibold text-brand ${className}`}>
      {initialsOf(name)}
    </span>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-3">
      <span className="bg-logo grid size-10 place-items-center rounded-xl">
        <Icon name="users" tone="on-dark" />
      </span>
      <span className="text-xl font-semibold tracking-tight mini:hidden">Teamly</span>
    </span>
  );
}

/** Soft blue line of advice. */
export function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl bg-info-subtle px-4 py-3 text-[13px] ${className}`}>
      <Icon name="info" size={20} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function Card({ title, description, action, children, className = "" }: { title?: string; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-3xl bg-surface p-5 sm:p-6 ${className}`}>
      {title && (
        <div className="mb-5 flex items-start justify-between gap-3 max-sm:flex-wrap">
          <div className="min-w-0">
            <h2 className="font-semibold">{title}</h2>
            {description && <p className="mt-0.5 text-[13px] text-ink-2">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function IconChip({ name }: { name: IconName }) {
  return <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-chip"><Icon name={name} /></span>;
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="-my-2 flex min-h-11 items-center gap-2 self-start rounded-lg text-sm text-ink-2 hover:text-ink">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m10 12-4-4 4-4" stroke="var(--color-blue)" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </Link>
  );
}

export const tableHead = "text-xs uppercase tracking-wide text-ink-2";
export const chipClass = (active: boolean, idle = "bg-subtle") =>
  `min-h-10 whitespace-nowrap rounded-full px-4 text-[13px] font-medium transition-colors ${active ? "bg-brand text-white" : `${idle} text-ink-2 hover:bg-tonal`}`;

export function PageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-ink-2">{description}</p>
      </div>
      {action}
    </header>
  );
}
