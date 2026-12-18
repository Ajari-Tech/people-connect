import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Teamly", template: "%s · Teamly" },
  description: "Attendance, leave and approvals in one place.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#e9effb" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
