import type { Metadata } from "next";
import { Logo } from "@/components/ui";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

function Artwork() {
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet="/images/login-mist.jpg" />
      {/* Served as is: compressing it again adds visible bands. Stretched, not cropped, so its white edge always meets the form. */}
      <img src="/images/login-mist-mobile.jpg" alt="" fetchPriority="high" className="animate-silk absolute inset-x-0 top-0 h-[390px] w-full origin-top object-fill lg:right-auto lg:h-full lg:w-[60.2%] lg:origin-left" />
    </picture>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-dvh bg-surface lg:bg-canvas lg:p-4">
      <div className="relative flex min-h-dvh flex-col overflow-hidden bg-surface lg:min-h-[max(720px,calc(100dvh-2rem))] lg:flex-row lg:rounded-3xl">
        <Artwork />
        <div className="absolute left-10 top-10 hidden lg:block">
          <Logo />
        </div>

        <section className="relative flex h-[320px] items-end px-6 pb-[62px] lg:absolute lg:bottom-10 lg:left-10 lg:block lg:h-auto lg:w-[46%] lg:p-0">
          <div className="mx-auto w-full max-w-[400px] lg:mx-0 lg:max-w-none">
            <p className="text-balance text-[30px] font-medium leading-[1.12] tracking-tight text-brand lg:text-[clamp(1.75rem,3.05vw,3.5rem)]">
              Less admin. <br />
              More time for people.
            </p>
            <p className="mt-6 hidden max-w-[440px] text-pretty leading-relaxed text-ink-2 lg:block">
              From a new hire’s first day to everyday attendance, leave and overtime. Everything your team needs, in one place.
            </p>
          </div>
        </section>

        <section className="relative flex flex-1 flex-col px-6 pb-8 lg:ml-auto lg:max-w-[45.5%] lg:p-10">
          <div className="mx-auto w-full max-w-[400px] pt-6 lg:my-auto lg:py-8">
            <LoginForm />
          </div>
          <p className="mt-auto pt-8 text-center text-sm text-ink-2 lg:mt-0 lg:pt-0">
            New here? <strong className="font-semibold text-brand">Ask your People team for an invite</strong>
          </p>
        </section>
      </div>
    </main>
  );
}
