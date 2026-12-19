import type { IconName } from "@/components/icon";

/**
 * Sample data only. Every name and number here is made up.
 * "Today" in this data is Tuesday 21 July 2026.
 */

export const user = { name: "Dewi Kartika", firstName: "Dewi", initials: "DK", team: "People team" };

export const initialsOf = (name: string) =>
  name.split(" ").map((part) => part[0]).slice(0, 2).join("");

/** The last 10 working days. The last one is today. */
export const days = ["Wed 8", "Thu 9", "Fri 10", "Mon 13", "Tue 14", "Wed 15", "Thu 16", "Fri 17", "Mon 20", "Tue 21"];

export const openPositions = { total: 5, finalRound: 2 };

/* ---------- Leave ---------- */

export type AwayKind = "this" | "approved" | "waiting";

export type LeadRequest = {
  id: string;
  name: string;
  team: string;
  type: string;
  days: number;
  dates: string;
  asked: string;
  wait: string;
  balance: string;
  reason: string;
  week: string[];
  /** `from` is the weekday index (0 = Monday), `length` is the number of days. */
  away: { name: string; from: number; length: number; kind: AwayKind }[];
};

export const leadRequests: LeadRequest[] = [
  {
    id: "elena", name: "Elena Rossi", team: "Design", type: "Annual", days: 3,
    dates: "Jul 28 – Jul 30", asked: "Mon 20 Jul", wait: "Waiting 1 day", balance: "12 → 9 days",
    reason: "Sister’s wedding in Bandung.",
    week: ["Mon 27", "Tue 28", "Wed 29", "Thu 30", "Fri 31"],
    away: [
      { name: "Elena", from: 1, length: 3, kind: "this" },
      { name: "James", from: 2, length: 3, kind: "approved" },
      { name: "Michael", from: 1, length: 3, kind: "waiting" },
    ],
  },
  {
    id: "sarah", name: "Sarah Adams", team: "Design", type: "Annual", days: 10,
    dates: "Aug 03 – Aug 14", asked: "Today · 08:30", wait: "Just in", balance: "12 → 2 days",
    reason: "Family trip to Yogyakarta.",
    week: ["Mon 3", "Tue 4", "Wed 5", "Thu 6", "Fri 7"],
    away: [
      { name: "Sarah", from: 0, length: 5, kind: "this" },
      { name: "Lena", from: 0, length: 5, kind: "waiting" },
    ],
  },
  {
    id: "omar", name: "Omar Haddad", team: "Marketing", type: "Parental", days: 65,
    dates: "Sep 01 – Nov 30", asked: "Mon 20 Jul", wait: "Waiting 1 day", balance: "Not affected",
    reason: "Our second child is due in early September.",
    week: ["Mon 31", "Tue 1", "Wed 2", "Thu 3", "Fri 4"],
    away: [{ name: "Omar", from: 1, length: 4, kind: "this" }],
  },
];

export type StaffStatus = "waiting" | "late" | "approved" | "declined";

export type StaffRequest = {
  id: string;
  name: string;
  team: string;
  type: string;
  days: number;
  dates: string;
  lead: string;
  status: StaffStatus;
  submitted: string;
  decided?: string;
  reminded?: string;
  balance: string;
};

export const staffRequests: StaffRequest[] = [
  { id: "lena", name: "Lena Vogt", team: "Finance", type: "Annual", days: 10, dates: "Aug 03 – Aug 14", lead: "Marco Bianchi", status: "late", submitted: "Fri 17 Jul · 09:14", reminded: "Mon 20 Jul · 09:14", balance: "12 → 2 days" },
  { id: "michael", name: "Michael Chen", team: "Engineering", type: "Annual", days: 3, dates: "Jul 28 – Jul 30", lead: "Elena Rossi", status: "waiting", submitted: "Today · 09:14", balance: "10 → 7 days" },
  { id: "tom", name: "Tom Becker", team: "Revenue", type: "Sick", days: 1, dates: "Jul 22", lead: "Elena Rossi", status: "waiting", submitted: "Today · 08:40", balance: "Not affected" },
  { id: "james", name: "James Okoye", team: "Engineering", type: "Annual", days: 3, dates: "Jul 29 – Jul 31", lead: "Elena Rossi", status: "approved", submitted: "Fri 17 Jul · 15:20", decided: "Mon 20 Jul", balance: "9 → 6 days" },
  { id: "aisha", name: "Aisha Rahman", team: "Engineering", type: "Annual", days: 2, dates: "Jul 20 – Jul 21", lead: "Marco Bianchi", status: "approved", submitted: "Fri 10 Jul · 11:05", decided: "Mon 13 Jul", balance: "11 → 9 days" },
  { id: "noah", name: "Noah Fischer", team: "Engineering", type: "Annual", days: 1, dates: "Jul 24", lead: "Elena Rossi", status: "declined", submitted: "Fri 17 Jul · 10:32", decided: "Mon 20 Jul", balance: "Stays at 8 days" },
  { id: "rina", name: "Rina Wulandari", team: "Revenue", type: "Annual", days: 3, dates: "Jul 15 – Jul 17", lead: "Omar Haddad", status: "approved", submitted: "Tue 7 Jul · 13:40", decided: "Wed 8 Jul", balance: "9 → 6 days" },
  { id: "putri", name: "Putri Handayani", team: "Marketing", type: "Annual", days: 5, dates: "Jul 20 – Jul 24", lead: "Omar Haddad", status: "approved", submitted: "Mon 6 Jul · 10:12", decided: "Tue 7 Jul", balance: "9 → 4 days" },
  { id: "hendra", name: "Hendra Gunawan", team: "Engineering", type: "Sick", days: 1, dates: "Jul 13", lead: "Elena Rossi", status: "approved", submitted: "Mon 13 Jul · 07:35", decided: "Mon 13 Jul", balance: "Not affected" },
  { id: "yoga", name: "Yoga Prasetyo", team: "Engineering", type: "Sick", days: 2, dates: "Jul 09 – Jul 10", lead: "Marco Bianchi", status: "approved", submitted: "Thu 9 Jul · 07:50", decided: "Thu 9 Jul", balance: "Not affected" },
  { id: "bayu", name: "Bayu Saputra", team: "Engineering", type: "Special", days: 2, dates: "Jul 08 – Jul 09", lead: "Marco Bianchi", status: "approved", submitted: "Wed 1 Jul · 09:20", decided: "Thu 2 Jul", balance: "Not affected" },
];

export const leads = ["Elena Rossi", "Marco Bianchi", "Omar Haddad", "Sarah Adams"];

export const leaveLabel = (r: { type: string; days: number }) =>
  `${r.type} leave · ${r.days} ${r.days === 1 ? "day" : "days"}`;

/* ---------- Overtime ---------- */

/* Staff only. Leads are not eligible, so nothing here waits for the People team. */
export type StaffClaim = {
  id: string;
  name: string;
  team: string;
  kind: "Overtime" | "Time off claim";
  hours: number;
  dates: string;
  when: string;
  lead: string;
  status: StaffStatus;
  submitted: string;
  decided?: string;
  reminded?: string;
  evidence: string;
};

export const staffClaims: StaffClaim[] = [
  { id: "c-lena", name: "Lena Vogt", team: "Finance", kind: "Overtime", hours: 5, dates: "Worked Jul 16", when: "Thu 16 Jul · 18:00 – 23:00", lead: "Marco Bianchi", status: "late", submitted: "Fri 17 Jul · 09:14", reminded: "Mon 20 Jul · 09:14", evidence: "1 file attached" },
  { id: "c-priya", name: "Priya Nair", team: "Design", kind: "Overtime", hours: 4, dates: "Worked Jul 18", when: "Sat 18 Jul · 09:00 – 13:00", lead: "Elena Rossi", status: "waiting", submitted: "Mon 20 Jul · 08:50", evidence: "1 file attached" },
  { id: "c-noah", name: "Noah Fischer", team: "Engineering", kind: "Time off claim", hours: 8, dates: "Day off Jul 31", when: "Fri 31 Jul", lead: "Elena Rossi", status: "waiting", submitted: "Today · 10:02", evidence: "Not needed" },
  { id: "c-aisha", name: "Aisha Rahman", team: "Engineering", kind: "Overtime", hours: 3, dates: "Worked Jul 17", when: "Fri 17 Jul · 18:00 – 21:00", lead: "Marco Bianchi", status: "approved", submitted: "Fri 17 Jul · 21:10", decided: "Mon 20 Jul", evidence: "1 file attached" },
  { id: "c-james", name: "James Okoye", team: "Engineering", kind: "Overtime", hours: 2, dates: "Worked Jul 16", when: "Thu 16 Jul · 18:00 – 20:00", lead: "Elena Rossi", status: "approved", submitted: "Fri 17 Jul · 08:31", decided: "Mon 20 Jul", evidence: "1 file attached" },
  { id: "c-daniel", name: "Daniel Weiss", team: "Revenue", kind: "Overtime", hours: 2, dates: "Worked Jul 15", when: "Wed 15 Jul · 18:00 – 20:00", lead: "Omar Haddad", status: "declined", submitted: "Thu 16 Jul · 09:02", decided: "Mon 20 Jul", evidence: "No file" },
];

export const claimLabel = (c: { kind: string; hours: number }) => `${c.kind} · ${c.hours}h`;

/* ---------- Navigation ---------- */

export type NavItem = { label: string; href: string; icon: IconName; count?: "leave" | "attendance" };

export const navigation: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ label: "Dashboard", href: "/dashboard", icon: "dashboard" }] },
  {
    title: "People",
    items: [
      { label: "Employees", href: "/employees", icon: "users" },
      { label: "Attendance", href: "/attendance", icon: "clock", count: "attendance" },
    ],
  },
  {
    title: "Requests",
    items: [
      { label: "Leave", href: "/leave", icon: "calendar", count: "leave" },
      { label: "Overtime", href: "/overtime", icon: "briefcase" },
    ],
  },
  {
    title: "Insights",
    items: [
      { label: "Reports", href: "/reports", icon: "chart" },
    ],
  },
];

/** Title of every screen, and the menu item it belongs to. Used by the breadcrumb and the menu. */
export const pages: Record<string, { title: string; parent?: string }> = {
  "/dashboard": { title: "Dashboard" },
  "/employees": { title: "Employees" },
  "/employees/profile": { title: "Employee profile", parent: "/employees" },
  "/add-employee": { title: "Add employee", parent: "/employees" },
  "/attendance": { title: "Attendance" },
  "/attendance/follow-up": { title: "Follow-up", parent: "/attendance" },
  "/attendance/month-close": { title: "Month close", parent: "/attendance" },
  "/leave": { title: "Leave" },
  "/leave/monitor": { title: "Staff monitoring", parent: "/leave" },
  "/leave/history": { title: "History", parent: "/leave" },
  "/request-leave": { title: "Request leave", parent: "/leave" },
  "/overtime": { title: "Overtime" },
  "/overtime/history": { title: "History", parent: "/overtime" },
  "/reports": { title: "Reports" },
  "/settings": { title: "Settings" },
  "/settings/notifications": { title: "Notifications", parent: "/settings" },
  "/settings/approval-rules": { title: "Approval rules", parent: "/settings" },
  "/settings/members": { title: "Members and roles", parent: "/settings" },
  "/help": { title: "Help" },
};
