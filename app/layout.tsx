import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Teamly", template: "%s · Teamly" },
  description: "People management in one place: employees, attendance, leave and overtime.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#e9effb" };

/** Runs before the first paint, so a reload never shows the wide sidebar first. Same key as lib/sidebar.ts. */
const sidebarScript = `try{if(localStorage.getItem("teamly-sidebar")==="mini")document.documentElement.dataset.sidebar="mini"}catch{}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: sidebarScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
