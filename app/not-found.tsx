import { ButtonLink, Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-3xl bg-surface p-8 text-center">
        <Logo />
        <h1 className="text-2xl font-semibold tracking-tight">We can’t find that page</h1>
        <p className="text-sm text-ink-2">The link may be old, or the page has moved.</p>
        <ButtonLink href="/dashboard">Go to dashboard</ButtonLink>
      </div>
    </main>
  );
}
