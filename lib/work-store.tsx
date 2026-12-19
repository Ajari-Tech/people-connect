"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { attendanceIssues, type AttendanceIssue, type Entry } from "@/lib/attendance";
import { staffClaims, type StaffClaim } from "@/lib/data";
import { employees as sampleEmployees, type Employee } from "@/lib/people";

export type MyRequest = { id: string; type: string; days: number; from: string; to: string; reason: string };
export type Delegation = { from: string; to: string; start: string; end: string };

const defaultSettings = {
  organization: "Teamly Inc.", url: "teamly.example/acme", industry: "Technology", size: "1–50",
  leave: true, attendance: true, onboarding: false, digest: true,
  escalateAfter: "48 hours",
  delegations: [
    { from: "Elena Rossi", to: "Marco Bianchi", start: "2026-07-28", end: "2026-07-30" },
    { from: "Sarah Adams", to: "Omar Haddad", start: "2026-08-03", end: "2026-08-14" },
  ] as Delegation[],
  roles: { "Ratna Wijaya": "Owner", "Dewi Kartika": "Admin", "Sofia Almeida": "Editor", "Lena Vogt": "Viewer" } as Record<string, string>,
};
export type Settings = typeof defaultSettings;

type WorkStore = {
  employees: Employee[];
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;

  claims: StaffClaim[];
  openClaims: number;
  remindClaim: (id: string) => void;
  reassignClaim: (id: string, lead: string) => void;

  marks: Record<string, Entry>;
  mark: (name: string, day: number, entry: Entry) => void;
  resolved: string[];
  resolve: (id: string) => void;
  reopen: (id: string) => void;
  issues: AttendanceIssue[];
  /** Attendance records the People team still has to decide. */
  openIssues: number;
  askLead: (id: string) => void;
  monthLocked: boolean;
  closeMonth: () => void;
  reopenMonth: () => void;

  myRequests: MyRequest[];
  submitRequest: (request: Omit<MyRequest, "id">) => void;
  cancelRequest: (id: string) => void;

  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
};

const WorkContext = createContext<WorkStore | null>(null);

/** Everything except leave decisions, kept in memory so all screens agree. Reloading the page resets it. */
export function WorkProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState(sampleEmployees);
  const [claims, setClaims] = useState(staffClaims);
  const [marks, setMarks] = useState<WorkStore["marks"]>({});
  const [resolved, setResolved] = useState<string[]>([]);
  const [issues, setIssues] = useState(attendanceIssues);
  const [monthLocked, setMonthLocked] = useState(false);
  const [myRequests, setMyRequests] = useState<MyRequest[]>([]);
  const [settings, setSettings] = useState(defaultSettings);

  const store = useMemo<WorkStore>(() => {
    const changeClaim = (id: string, patch: Partial<StaffClaim>) =>
      setClaims((all) => all.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    return {
      employees,
      addEmployee: (employee) => setEmployees((all) => [employee, ...all]),
      updateEmployee: (id, patch) => setEmployees((all) => all.map((e) => (e.id === id ? { ...e, ...patch } : e))),

      claims,
      openClaims: claims.filter((c) => c.status === "waiting" || c.status === "late").length,
      remindClaim: (id) => changeClaim(id, { reminded: "Just now" }),
      reassignClaim: (id, lead) => changeClaim(id, { lead, status: "waiting", reminded: undefined }),

      marks,
      // A change by hand also settles the open issue of that day.
      mark: (name, day, entry) => {
        setMarks((all) => ({ ...all, [`${name}|${day}`]: entry }));
        const issue = issues.find((x) => x.name === name && x.day === day && !x.decided);
        if (issue) setResolved((all) => [...new Set([...all, issue.id])]);
      },
      resolved,
      resolve: (id) => setResolved((all) => [...new Set([...all, id])]),
      reopen: (id) => {
        setResolved((all) => all.filter((x) => x !== id));
        const issue = issues.find((x) => x.id === id);
        if (issue) setMarks((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== `${issue.name}|${issue.day}`)));
      },
      issues,
      openIssues: issues.filter((x) => !x.decided && !resolved.includes(x.id)).length,
      askLead: (id) => setIssues((all) => all.map((x) => (x.id === id ? { ...x, asked: "Just now" } : x))),
      monthLocked,
      closeMonth: () => setMonthLocked(true),
      reopenMonth: () => setMonthLocked(false),

      myRequests,
      submitRequest: (request) => setMyRequests((all) => [{ ...request, id: crypto.randomUUID() }, ...all]),
      cancelRequest: (id) => setMyRequests((all) => all.filter((r) => r.id !== id)),

      settings,
      updateSettings: (patch) => setSettings((all) => ({ ...all, ...patch })),
    };
  }, [employees, claims, marks, resolved, issues, monthLocked, myRequests, settings]);

  return <WorkContext value={store}>{children}</WorkContext>;
}

export function useWork() {
  const store = use(WorkContext);
  if (!store) throw new Error("useWork must be used inside WorkProvider");
  return store;
}
