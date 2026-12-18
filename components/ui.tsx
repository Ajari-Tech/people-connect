import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/components/icon";
import { initialsOf } from "@/lib/data";

const buttonBase =
  "inline-flex min-h-11 items-center justify-center rounded-2xl px-5 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-60";
const buttonTone = {
  primary: "bg-brand text-white enabled:hover:bg-brand-hover [a&]:hover:bg-brand-hover",
  secondary: "bg-tonal text-brand enabled:hover:bg-tonal-hover [a&]:hover:bg-tonal-hover",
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
  neutral: "bg-subtle text-ink-2",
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
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-canvas font-semibold text-brand ${className}`}>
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
      <span className="text-xl font-semibold tracking-tight">Teamly</span>
    </span>
  );
}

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
