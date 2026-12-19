import type { ComponentProps, ReactNode } from "react";

export const fieldClass =
  "h-12 w-full rounded-2xl bg-subtle px-4 text-base text-ink transition-colors duration-200 placeholder:text-ink-3 hover:bg-[#e6edfc] focus:bg-surface focus:outline-2 focus:outline-offset-0 focus:outline-focus aria-invalid:outline-2 aria-invalid:outline-danger lg:text-sm";

type FieldProps = { id: string; label: string; error?: string; hint?: string };

function Field({ id, label, error, hint, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-[13px] font-medium text-ink-2">{label}</label>
      {children}
      {error ? <p id={`${id}-note`} className="mt-1.5 text-[13px] text-danger">{error}</p> : hint && <p id={`${id}-note`} className="mt-1.5 text-[13px] text-ink-2">{hint}</p>}
    </div>
  );
}

const described = ({ id, error, hint }: FieldProps) => ({ id, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? `${id}-note` : undefined });

export function TextField({ label, error, hint, className = "", ...input }: FieldProps & ComponentProps<"input">) {
  const field = { id: input.id, label, error, hint };
  return <Field {...field}><input {...input} {...described(field)} className={`${fieldClass} ${className}`} /></Field>;
}

export function TextArea({ label, error, hint, ...input }: FieldProps & ComponentProps<"textarea">) {
  const field = { id: input.id, label, error, hint };
  return <Field {...field}><textarea rows={4} {...input} {...described(field)} className={`${fieldClass} h-auto resize-y py-3`} /></Field>;
}

const arrow = (
  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2">
    <path d="m1.500 1.500 4.500 4.500 4.500-4.500" stroke="var(--color-blue)" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function SelectField({ label, error, hint, options, placeholder, ...select }: FieldProps & { options: readonly string[]; placeholder?: string } & ComponentProps<"select">) {
  const field = { id: select.id, label, error, hint };
  return (
    <Field {...field}>
      <span className="relative block">
        <select {...select} {...described(field)} className={`${fieldClass} appearance-none truncate pr-10 ${select.value === "" ? "text-ink-3" : ""}`}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        {arrow}
      </span>
    </Field>
  );
}

/** Compact dropdown for filtering a list. White on the page, `bg-subtle` inside a card. */
export function FilterSelect({ label, options, value, onChange, fill = "bg-surface" }: { label: string; options: readonly string[]; value: string; onChange: (value: string) => void; fill?: string }) {
  return (
    <span className="relative inline-block">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`h-11 max-w-full appearance-none rounded-2xl ${fill} pl-4 pr-10 text-base font-medium transition-colors hover:bg-tonal lg:text-sm ${value ? "text-brand" : "text-ink-2"}`}>
        <option value="">{label}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {arrow}
    </span>
  );
}
