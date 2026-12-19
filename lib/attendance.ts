import { days } from "@/lib/data";
import { departments, isLead, overtimeByDepartment, workforce } from "@/lib/people";

/** Daily clock-in records for everyone, over the last 10 working days. All attendance totals are counted from these. */

export type DayStatus = "On time" | "Late" | "Absent" | "On leave" | "Not clocked in";
export type Entry = { status: DayStatus; in?: string; out?: string };

export const LATE_AFTER = "09:15";
export const today = days.length - 1;
const dates = [8, 9, 10, 13, 14, 15, 16, 17, 20, 21];
const weekdays = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" };
export const fullDay = (i: number) => `${weekdays[days[i].split(" ")[0] as keyof typeof weekdays]}, July ${dates[i]}, 2026`;

/** People with something to look at come first. */
const first = ["Elena Rossi", "James Okoye", "Sofia Almeida", "Daniel Weiss", "Aisha Rahman", "Marco Bianchi", "Priya Nair", "Lena Vogt", "Noah Fischer", "Tom Becker"];
const order = (name: string) => (first.includes(name) ? first.indexOf(name) : first.length);
const logPeople = workforce.map((e) => ({ name: e.name, team: e.department, joined: e.joined })).sort((a, b) => order(a.name) - order(b.name));

/** Everyone who had already joined on that day. */
export const peopleOn = (day: number) => logPeople.filter((p) => p.joined <= `2026-07-${String(dates[day]).padStart(2, "0")}`);

/** Approved leave in these 10 days. `from` and `to` are positions in `days`. Matches the requests on the Leave page. */
export const leaveLog = [
  { name: "Bayu Saputra", type: "Special", from: 0, to: 1 },
  { name: "Yoga Prasetyo", type: "Sick", from: 1, to: 2 },
  { name: "Hendra Gunawan", type: "Sick", from: 3, to: 3 },
  { name: "Rina Wulandari", type: "Annual", from: 5, to: 7 },
  { name: "Aisha Rahman", type: "Annual", from: 8, to: 9 },
  { name: "Putri Handayani", type: "Annual", from: 8, to: 9 },
];

/** Late arrivals by position in `days`, besides the ones with a fixed time in `known`. */
const lateOn: Record<number, string[]> = {
  0: ["Fajar Nugroho", "Citra Lestari", "Dimas Ramadhan"],
  1: ["Andi Pratama"],
  2: ["Citra Lestari", "Andi Pratama", "Dimas Ramadhan", "Gilang Permana", "Nanda Kusuma", "Wulan Sari"],
  3: ["Fajar Nugroho", "Gilang Permana", "Michael Chen", "Arif Setiawan"],
  4: ["Nanda Kusuma"],
  5: ["Citra Lestari"],
  6: ["Dimas Ramadhan"],
  7: ["Andi Pratama", "Gilang Permana", "Nanda Kusuma", "Wulan Sari", "Fajar Nugroho", "Bayu Saputra", "Citra Lestari"],
  8: ["Fajar Nugroho", "Dimas Ramadhan", "Arif Setiawan", "Wulan Sari", "Michael Chen"],
};

const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const known: Record<string, Entry> = {
  "Elena Rossi|9": { status: "On time", in: "09:02" },
  "James Okoye|9": { status: "Late", in: "09:24" },
  "Sofia Almeida|9": { status: "On time", in: "08:55" },
  "Daniel Weiss|9": { status: "Absent" },
  "Marco Bianchi|9": { status: "On time", in: "08:48" },
  "Priya Nair|9": { status: "Late", in: "09:31" },
  "Lena Vogt|9": { status: "Not clocked in" },
  "Elena Rossi|8": { status: "On time", in: "09:01" },
  "Marco Bianchi|8": { status: "On time", in: "08:52" },
  "Noah Fischer|6": { status: "On time", in: "08:58" },
  "Tom Becker|6": { status: "Absent" },
  "Lena Vogt|6": { status: "On time", in: "08:57", out: "23:05" },
  "James Okoye|6": { status: "On time", in: "09:06", out: "20:04" },
  "Aisha Rahman|7": { status: "On time", in: "08:44", out: "21:03" },
  "Bayu Saputra|5": { status: "On time", in: "08:51", out: "18:05" },
  "Wulan Sari|4": { status: "On time", in: "08:50", out: "18:02" },
  "Daniel Weiss|5": { status: "On time", in: "09:03", out: "20:06" },
  "Daniel Weiss|2": { status: "Late", in: "09:22", out: "18:15" },
  "Priya Nair|4": { status: "Late", in: "09:18", out: "18:21" },
};

function baseEntry(name: string, day: number): Entry {
  const fixed = known[`${name}|${day}`];
  if (fixed) return fixed;
  if (leaveLog.some((l) => l.name === name && day >= l.from && day <= l.to)) return { status: "On leave" };
  const seed = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, day * 577 + 13);
  const isLate = lateOn[day]?.includes(name);
  return { status: isLate ? "Late" : "On time", in: clock(isLate ? 557 + (seed % 22) : 515 + (seed % 38)), out: day === today ? undefined : clock(1068 + (seed % 29)) };
}

/** Minutes between clock-in and clock-out. 0 while one of them is missing. */
export function minutesOf({ in: start, out }: Entry) {
  if (!start || !out) return 0;
  const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  return Math.max(0, toMinutes(out) - toMinutes(start));
}

export const hoursText = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
export const hoursOf = (entry: Entry) => (minutesOf(entry) ? hoursText(minutesOf(entry)) : null);

/* ---------- Follow-up ---------- */

/** A record that looks wrong. Only the People team can change attendance. A lead can be asked what happened, but never edits. */
export type AttendanceIssue = {
  id: string; name: string; team: string; day: number; lead: string;
  issue: string; recorded: string; source: string; found: string;
  /** Working days open, once past the 2-day limit. */
  lateDays?: number;
  /** When the lead was asked, and what they said. */
  asked?: string; answer?: string;
  /** The suggested decision, and what the record says afterwards. */
  action: string; result: string;
  /** What the daily record becomes with the suggested decision. Without it the record stays the same. */
  fix?: Entry;
  /** When it was already decided before today. */
  decided?: string;
};

export const attendanceIssues: AttendanceIssue[] = [
  { id: "x-tom", name: "Tom Becker", team: "Revenue", day: 6, lead: "Elena Rossi", issue: "Absent, no leave request", recorded: "No clock-in", source: "No scan", found: "Thu 16 Jul · 09:15", lateDays: 3, asked: "Fri 17 Jul · 09:00", action: "Keep as absent", result: "Kept as absent" },
  { id: "x-noah", name: "Noah Fischer", team: "Engineering", day: 6, lead: "Elena Rossi", issue: "No clock-out", recorded: "In 08:58, out missing", source: "Face ID · WFH", found: "Thu 16 Jul · 23:59", lateDays: 3, asked: "Fri 17 Jul · 09:00", answer: "Noah finished at 18:10.", action: "Use 18:10", result: "Clock-out set to 18:10", fix: { status: "On time", in: "08:58", out: "18:10" } },
  { id: "x-aisha", name: "Aisha Rahman", team: "Engineering", day: 7, lead: "Marco Bianchi", issue: "WFH, location was off", recorded: "In 08:44, out 21:03", source: "Face ID · WFH", found: "Fri 17 Jul · 08:44", lateDays: 2, action: "Accept record", result: "Accepted as recorded" },
  { id: "x-elena", name: "Elena Rossi", team: "Design", day: 8, lead: "Sarah Adams", issue: "Forgot to clock out", recorded: "In 09:01, asks for out 18:12", source: "Face ID · Office", found: "Today · 08:20", action: "Accept 18:12", result: "Clock-out set to 18:12", fix: { status: "On time", in: "09:01", out: "18:12" } },
  { id: "x-marco", name: "Marco Bianchi", team: "Finance", day: 8, lead: "Sarah Adams", issue: "No clock-out", recorded: "In 08:52, out missing", source: "Face ID · Office", found: "Mon 20 Jul · 23:59", action: "Use 18:00", result: "Clock-out set to 18:00", fix: { status: "On time", in: "08:52", out: "18:00" } },
  { id: "x-lena", name: "Lena Vogt", team: "Finance", day: 9, lead: "Marco Bianchi", issue: "Face scan failed", recorded: "No clock-in after 3 tries", source: "Face ID · Office", found: "Today · 09:12", action: "Reset face data", result: "Face data reset, Lena can scan again" },
  { id: "x-daniel", name: "Daniel Weiss", team: "Revenue", day: 9, lead: "Omar Haddad", issue: "Absent, no leave request", recorded: "No clock-in", source: "No scan", found: "Today · 09:15", action: "Keep as absent", result: "Kept as absent" },
  { id: "x-bayu", name: "Bayu Saputra", team: "Engineering", day: 5, lead: "Marco Bianchi", issue: "No clock-out", recorded: "In 08:51, out missing", source: "Face ID · Office", found: "Wed 15 Jul · 23:59", asked: "Thu 16 Jul · 08:40", answer: "Bayu left at 18:05.", action: "Use 18:05", decided: "Thu 16 Jul · 10:05", result: "Clock-out set to 18:05" },
  { id: "x-wulan", name: "Wulan Sari", team: "Revenue", day: 4, lead: "Omar Haddad", issue: "Scanner was busy", recorded: "Asks for clock-in 08:50", source: "Face ID · Office", found: "Tue 14 Jul · 09:20", action: "Accept 08:50", decided: "Tue 14 Jul · 11:30", result: "Clock-in set to 08:50" },
];

export function entryFor(name: string, day: number, marks: Record<string, Entry>, resolved: string[]): Entry {
  const fix = attendanceIssues.find((x) => x.name === name && x.day === day && x.fix && resolved.includes(x.id))?.fix;
  return marks[`${name}|${day}`] ?? fix ?? baseEntry(name, day);
}

/* ---------- Totals ---------- */

export type Bucket = Exclude<DayStatus, "Not clocked in">;
export const bucketOf = (status: DayStatus): Bucket => (status === "Not clocked in" ? "Absent" : status);

export function countsFor(day: number, marks: Record<string, Entry> = {}, resolved: string[] = []) {
  const counts: Record<Bucket, number> = { "On time": 0, Late: 0, Absent: 0, "On leave": 0 };
  for (const { name } of peopleOn(day)) counts[bucketOf(entryFor(name, day, marks, resolved).status)]++;
  return counts;
}

/** One line per person over all days: how often they were here, and how long. */
export function recapOf(name: string, marks: Record<string, Entry>, resolved: string[]) {
  const records = days.map((_, day) => ({ day, entry: peopleOn(day).some((p) => p.name === name) ? entryFor(name, day, marks, resolved) : null }));
  const counts: Record<Bucket, number> = { "On time": 0, Late: 0, Absent: 0, "On leave": 0 };
  let minutes = 0;
  let missingOut = 0;
  for (const { day, entry } of records) {
    if (!entry) continue;
    counts[bucketOf(entry.status)]++;
    minutes += minutesOf(entry);
    if (entry.in && !entry.out && day !== today) missingOut++;
  }
  return { records, counts, minutes, missingOut };
}

/** Share of people on time for every day, for the dashboard chart. */
export const attendanceByDay = (marks: Record<string, Entry> = {}, resolved: string[] = []) => days.map((day, i) => {
  const people = peopleOn(i).length;
  const onTime = countsFor(i, marks, resolved)["On time"];
  return { day, people, onTime, rate: (onTime / people) * 100 };
});

export const departmentStats = departments.map((name) => {
  const people = workforce.filter((e) => e.department === name);
  return { name, people: people.length, staff: people.filter((e) => !isLead(e.name)).length, onTime: people.filter((e) => baseEntry(e.name, today).status === "On time").length, overtime: overtimeByDepartment[name] };
});
