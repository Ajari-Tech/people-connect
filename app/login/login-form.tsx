"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui";

const fieldClass =
  "h-12 w-full rounded-2xl bg-subtle px-4 text-base text-ink transition-colors duration-200 placeholder:text-ink-3 hover:bg-[#e6edfc] focus:bg-surface focus:outline-2 focus:outline-offset-0 focus:outline-focus aria-invalid:outline-2 aria-invalid:outline-danger lg:text-sm";

/**
 * Demo sign-in. It checks nothing and sends nothing: the fields have no `name`, so their
 * values never leave the browser. Replace `enter` with real authentication before using real data.
 */
export function LoginForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [resetNote, setResetNote] = useState(false);

  const enter = () => startTransition(() => router.push("/dashboard"));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = {
      email: /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter your work email, like you@company.com.",
      password: password ? undefined : "Enter your password.",
    };
    setErrors(next);
    if (next.email) document.getElementById("email")?.focus();
    else if (next.password) document.getElementById("password")?.focus();
    else enter();
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight lg:text-[32px] lg:leading-tight">Good to see you again</h1>
        <p className="mt-1.5 text-ink-2">Sign in and see what needs you today.</p>
      </div>

      <div className="animate-rise mt-6 space-y-4 [animation-delay:80ms]">
        <div>
          <label htmlFor="email" className="mb-2 block text-[13px] font-medium text-ink-2">Work email</label>
          <input id="email" type="email" autoComplete="username" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} className={fieldClass} />
          {errors.email && <p id="email-error" className="mt-1.5 text-[13px] text-danger">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-[13px] font-medium text-ink-2">Password</label>
          <div className="relative">
            <input id="password" type={visible ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : undefined} className={`${fieldClass} pr-18`} />
            <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"} className="absolute inset-y-0 right-1 min-w-14 rounded-xl text-[13px] font-medium text-ink-2 hover:text-ink">
              {visible ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password && <p id="password-error" className="mt-1.5 text-[13px] text-danger">{errors.password}</p>}
        </div>
      </div>

      <div className="animate-rise [animation-delay:160ms]">
        <div className="mt-2 flex items-center justify-between gap-4 text-sm">
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-ink-2">
            <input type="checkbox" defaultChecked className="size-5 accent-brand" />
            Keep me signed in
          </label>
          <button type="button" aria-expanded={resetNote} onClick={() => setResetNote(!resetNote)} className="min-h-11 rounded-lg font-semibold text-brand hover:underline">
            Forgot password?
          </button>
        </div>
        {resetNote && <p role="status" className="mb-3 rounded-2xl bg-info-subtle px-4 py-3 text-[13px] text-ink-2">Your People team can reset it for you.</p>}

        <Button type="submit" disabled={pending} className="mt-2 h-12 w-full">{pending ? "Signing in…" : "Sign in"}</Button>
        <p className="mt-4 text-center text-[13px] text-ink-3">Demo with sample data. Any email and password will work.</p>
      </div>
    </form>
  );
}
