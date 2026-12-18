import type { IconName } from "@/components/icon";

/**
 * Sample data only. Every name and number here is made up.
 * "Today" in this data is Tuesday 21 July 2026.
 */

export const user = { name: "Dewi Kartika", firstName: "Dewi", initials: "DK", team: "People team" };

export const initialsOf = (name: string) =>
  name.split(" ").map((part) => part[0]).slice(0, 2).join("");

/* ---------- Attendance ---------- */

export const HEADCOUNT = 1248;

const days = ["Wed 8", "Thu 9", "Fri 10", "Mon 13", "Tue 14", "Wed 15", "Thu 16", "Fri 17", "Mon 20", "Tue 21"];
const late = [54, 48, 60, 57, 50, 43, 46, 60, 51, 42];
const absent = [21, 18, 26, 22, 19, 17, 18, 24, 20, 16];
export const onLeave = [30, 31, 41, 38, 33, 30, 31, 38, 39, 34];

export const attendance = days.map((day, i) => {
  const onTime = HEADCOUNT - late[i] - absent[i] - onLeave[i];
  return { day, onTime, rate: (onTime / HEADCOUNT) * 100 };
});

export const headcountByMonth = [1114, 1121, 1133, 1140, 1152, 1166, 1171, 1189, 1203, 1216, 1231, HEADCOUNT];

export const openPositions = { total: 17, finalRound: 5 };

/* ---------- Dashboard ---------- */

export const overtimeWaiting = [
  { id: "ot-sarah", name: "Sarah Adams", detail: "Time off claim · 4h" },
  { id: "ot-omar", name: "Omar Haddad", detail: "Overtime · 3h" },
];

export const recentHires = [
  { name: "Nadia Putri", role: "Product Designer", department: "Design", start: "Jul 15, 2026", status: "Active" },
  { name: "Rafi Hakim", role: "Backend Engineer", department: "Engineering", start: "Jul 14, 2026", status: "Active" },
  { name: "Sofia Almeida", role: "HR Coordinator", department: "People Ops", start: "Jul 10, 2026", status: "Active" },
  { name: "Daniel Weiss", role: "Sales Executive", department: "Revenue", start: "Jul 08, 2026", status: "Pending" },
] as const;

/* ---------- Leave ---------- */

export type AwayKind = "this" | "approved" | "waiting";

export type ManagerRequest = {
  id: string;
  name: string;
  team: string;
  reports: number;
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

export const managerRequests: ManagerRequest[] = [
  {
    id: "elena", name: "Elena Rossi", team: "Design", reports: 3, type: "Annual", days: 3,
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
    id: "sarah", name: "Sarah Adams", team: "Design", reports: 12, type: "Annual", days: 10,
    dates: "Aug 03 – Aug 14", asked: "Today 08:30", wait: "Just in", balance: "12 → 2 days",
    reason: "Family trip to Yogyakarta.",
    week: ["Mon 3", "Tue 4", "Wed 5", "Thu 6", "Fri 7"],
    away: [
      { name: "Sarah", from: 0, length: 5, kind: "this" },
      { name: "Lena", from: 0, length: 5, kind: "waiting" },
    ],
  },
  {
    id: "omar", name: "Omar Haddad", team: "Marketing", reports: 8, type: "Parental", days: 65,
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
  manager: string;
  status: StaffStatus;
  submitted: string;
  decided?: string;
  reminded?: string;
  balance: string;
};

export const staffRequests: StaffRequest[] = [
  { id: "lena", name: "Lena Vogt", team: "Finance", type: "Annual", days: 10, dates: "Aug 03 – Aug 14", manager: "Marco Bianchi", status: "late", submitted: "Fri 17 Jul · 09:14", reminded: "Mon 20 Jul · 09:14", balance: "12 → 2 days" },
  { id: "michael", name: "Michael Chen", team: "Engineering", type: "Annual", days: 3, dates: "Jul 28 – Jul 30", manager: "Elena Rossi", status: "waiting", submitted: "Today · 09:14", balance: "10 → 7 days" },
  { id: "tom", name: "Tom Becker", team: "Revenue", type: "Sick", days: 1, dates: "Jul 22", manager: "Elena Rossi", status: "waiting", submitted: "Today · 08:40", balance: "Not affected" },
  { id: "james", name: "James Okoye", team: "Engineering", type: "Annual", days: 3, dates: "Jul 29 – Jul 31", manager: "Elena Rossi", status: "approved", submitted: "Fri 17 Jul · 15:20", decided: "Mon 20 Jul", balance: "9 → 6 days" },
  { id: "aisha", name: "Aisha Rahman", team: "Engineering", type: "Annual", days: 2, dates: "Jul 20 – Jul 21", manager: "Marco Bianchi", status: "approved", submitted: "Fri 10 Jul · 11:05", decided: "Mon 13 Jul", balance: "11 → 9 days" },
  { id: "noah", name: "Noah Fischer", team: "Engineering", type: "Annual", days: 1, dates: "Jul 24", manager: "Elena Rossi", status: "declined", submitted: "Fri 17 Jul · 10:32", decided: "Mon 20 Jul", balance: "Stays at 8 days" },
];

export const managers = ["Elena Rossi", "Marco Bianchi", "Omar Haddad", "Sarah Adams"];

export const leaveLabel = (r: { type: string; days: number }) =>
  `${r.type} leave · ${r.days} ${r.days === 1 ? "day" : "days"}`;

/* ---------- Navigation ---------- */

export type NavItem = { label: string; href: string; icon: IconName; count?: "leave" | "overtime" };

export const navigation: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ label: "Dashboard", href: "/dashboard", icon: "dashboard" }] },
  {
    title: "People",
    items: [
      { label: "Employees", href: "/employees", icon: "users" },
      { label: "Attendance", href: "/attendance", icon: "clock" },
    ],
  },
  {
    title: "Requests",
    items: [
      { label: "Leave", href: "/leave", icon: "calendar", count: "leave" },
      { label: "Overtime", href: "/overtime", icon: "briefcase", count: "overtime" },
    ],
  },
  {
    title: "Finance",
    items: [
      { label: "Payroll", href: "/payroll", icon: "wallet" },
      { label: "Reports", href: "/reports", icon: "chart" },
    ],
  },
];

/** Screens that are linked but not built yet. They share one "coming next" page. */
export const upcomingSections: Record<string, { title: string; icon: IconName }> = {
  employees: { title: "Employees", icon: "users" },
  attendance: { title: "Attendance", icon: "clock" },
  overtime: { title: "Overtime", icon: "briefcase" },
  payroll: { title: "Payroll", icon: "wallet" },
  reports: { title: "Reports", icon: "chart" },
  settings: { title: "Settings", icon: "settings" },
  help: { title: "Help", icon: "help" },
  "add-employee": { title: "Add employee", icon: "users" },
  "request-leave": { title: "Request leave", icon: "calendar" },
};
