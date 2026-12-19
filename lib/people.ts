/** Sample people only. Names, phone numbers and addresses are made up; ".example" mail addresses cannot exist. */

export const departments = ["Engineering", "Revenue", "Marketing", "Design", "Finance", "People Ops"] as const;

/** Overtime hours in July so far. Staff only, leads are not eligible. */
export const overtimeByDepartment: Record<string, number> = { Engineering: 34, Revenue: 8, Marketing: 4, Design: 5, Finance: 8, "People Ops": 3 };

export const offices = ["Jakarta HQ", "Bandung Hub", "Yogyakarta Studio", "Remote"];
export const employeeTypes = ["Full-time", "Contract", "Intern"];
export const employeeStatuses = ["Active", "Probation", "Offboarded"] as const;
export type EmployeeStatus = (typeof employeeStatuses)[number];

export type Employee = {
  id: string;
  code: string;
  name: string;
  title: string;
  department: string;
  lead: string;
  office: string;
  type: string;
  status: EmployeeStatus;
  joined: string;
  level: string;
  email: string;
  phone: string;
  /** Annual leave days left out of 12, and sick days left out of 10. */
  annual: number;
  sick: number;
  missingDocuments: string[];
};

export const documentTypes = [
  { id: "ktp", label: "ID card (KTP)", icon: "card", required: true, hints: ["ktp", "id-card", "idcard"] },
  { id: "npwp", label: "Tax number (NPWP)", icon: "file", required: true, hints: ["npwp", "tax"] },
  { id: "contract", label: "Signed contract", icon: "clipboard", required: true, hints: ["contract", "kontrak"] },
  { id: "bank", label: "Bank account book", icon: "wallet", required: true, hints: ["bank", "tabungan"] },
  { id: "bpjs", label: "BPJS card", icon: "shield", required: false, hints: ["bpjs"] },
  { id: "diploma", label: "Diploma or certificate", icon: "file", required: false, hints: ["diploma", "ijazah", "certificate"] },
] as const;

export const idOf = (name: string) => name.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");
export const emailOf = (name: string) => `${name.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ".")}@teamly.example`;

type Row = [name: string, title: string, department: string, lead: string, office: string, joined: string, level: string, annual: number, sick: number, extra?: Partial<Employee>];

const rows: Row[] = [
  ["Elena Rossi", "Senior Product Designer", "Design", "Sarah Adams", "Jakarta HQ", "2023-03-06", "L4 · Senior", 12, 7],
  ["James Okoye", "Backend Engineer", "Engineering", "Elena Rossi", "Jakarta HQ", "2024-01-15", "L3 · Mid", 6, 9],
  ["Sofia Almeida", "HR Coordinator", "People Ops", "Ratna Wijaya", "Jakarta HQ", "2026-07-10", "L2 · Associate", 5, 10, { missingDocuments: ["diploma"] }],
  ["Daniel Weiss", "Sales Executive", "Revenue", "Omar Haddad", "Jakarta HQ", "2026-07-08", "L3 · Mid", 5, 10, { status: "Probation", missingDocuments: ["bank", "bpjs"] }],
  ["Aisha Rahman", "Frontend Engineer", "Engineering", "Marco Bianchi", "Bandung Hub", "2023-09-04", "L3 · Mid", 9, 8],
  ["Marco Bianchi", "Finance Analyst", "Finance", "Sarah Adams", "Jakarta HQ", "2022-05-16", "L4 · Senior", 4, 10],
  ["Grace Kim", "Marketing Lead", "Marketing", "Omar Haddad", "Jakarta HQ", "2021-11-01", "L4 · Senior", 0, 10, { status: "Offboarded" }],
  ["Noah Fischer", "DevOps Engineer", "Engineering", "Elena Rossi", "Remote", "2024-06-03", "L3 · Mid", 8, 9],
  ["Sarah Adams", "Design Director", "Design", "Ratna Wijaya", "Jakarta HQ", "2020-02-10", "L5 · Director", 12, 10],
  ["Omar Haddad", "Marketing Director", "Marketing", "Ratna Wijaya", "Jakarta HQ", "2020-08-17", "L5 · Director", 7, 10],
  ["Tom Becker", "Account Manager", "Revenue", "Elena Rossi", "Jakarta HQ", "2023-01-09", "L3 · Mid", 7, 6],
  ["Lena Vogt", "Payroll Specialist", "Finance", "Marco Bianchi", "Jakarta HQ", "2022-10-03", "L3 · Mid", 12, 9],
  ["Priya Nair", "UX Researcher", "Design", "Elena Rossi", "Bandung Hub", "2024-03-11", "L3 · Mid", 10, 10],
  ["Michael Chen", "Data Engineer", "Engineering", "Elena Rossi", "Remote", "2023-07-24", "L3 · Mid", 10, 8],
  ["Nadia Putri", "Product Designer", "Design", "Sarah Adams", "Jakarta HQ", "2026-07-15", "L3 · Mid", 5, 10, { missingDocuments: ["bpjs"] }],
  ["Rafi Hakim", "Backend Engineer", "Engineering", "Marco Bianchi", "Bandung Hub", "2026-07-14", "L3 · Mid", 5, 10],
  ["Dewi Kartika", "People Partner", "People Ops", "Ratna Wijaya", "Jakarta HQ", "2022-02-07", "L4 · Senior", 9, 10],
  ["Ratna Wijaya", "Head of People", "People Ops", "Board", "Jakarta HQ", "2019-04-01", "L5 · Director", 8, 10],
  ["Bayu Saputra", "Mobile Engineer", "Engineering", "Marco Bianchi", "Yogyakarta Studio", "2024-09-02", "L3 · Mid", 7, 10],
  ["Citra Lestari", "Content Strategist", "Marketing", "Omar Haddad", "Yogyakarta Studio", "2025-02-17", "L2 · Associate", 10, 9],
  ["Andi Pratama", "QA Engineer", "Engineering", "Marco Bianchi", "Bandung Hub", "2025-05-05", "L2 · Associate", 8, 10],
  ["Maya Anggraini", "Design Intern", "Design", "Sarah Adams", "Jakarta HQ", "2026-06-01", "L1 · Intern", 6, 10, { type: "Intern", missingDocuments: ["npwp"] }],
  ["Fajar Nugroho", "Sales Operations", "Revenue", "Omar Haddad", "Remote", "2025-10-13", "L2 · Associate", 11, 10, { type: "Contract" }],
  ["Indah Permata", "Accountant", "Finance", "Marco Bianchi", "Jakarta HQ", "2024-11-18", "L2 · Associate", 6, 7],
  ["Yoga Prasetyo", "Frontend Engineer", "Engineering", "Marco Bianchi", "Bandung Hub", "2023-05-08", "L3 · Mid", 8, 8],
  ["Hendra Gunawan", "Site Reliability Engineer", "Engineering", "Elena Rossi", "Jakarta HQ", "2022-08-01", "L4 · Senior", 7, 9],
  ["Dimas Ramadhan", "Mobile Engineer", "Engineering", "Marco Bianchi", "Yogyakarta Studio", "2024-02-05", "L3 · Mid", 9, 10],
  ["Gilang Permana", "QA Engineer", "Engineering", "Marco Bianchi", "Bandung Hub", "2025-03-03", "L2 · Associate", 10, 10],
  ["Arif Setiawan", "Security Engineer", "Engineering", "Elena Rossi", "Remote", "2023-11-13", "L4 · Senior", 6, 9],
  ["Nanda Kusuma", "Frontend Engineer", "Engineering", "Marco Bianchi", "Jakarta HQ", "2026-01-12", "L2 · Associate", 9, 10],
  ["Reza Maulana", "Software Architect", "Engineering", "Elena Rossi", "Jakarta HQ", "2021-06-14", "L4 · Senior", 8, 10],
  ["Rina Wulandari", "Account Executive", "Revenue", "Omar Haddad", "Jakarta HQ", "2024-04-22", "L3 · Mid", 6, 10],
  ["Wulan Sari", "Customer Success Associate", "Revenue", "Omar Haddad", "Jakarta HQ", "2025-07-07", "L2 · Associate", 10, 9],
  ["Yusuf Hidayat", "Sales Executive", "Revenue", "Omar Haddad", "Bandung Hub", "2026-03-02", "L2 · Associate", 9, 10],
  ["Intan Maharani", "Partnerships Manager", "Revenue", "Omar Haddad", "Jakarta HQ", "2022-09-19", "L4 · Senior", 7, 10],
  ["Putri Handayani", "Social Media Specialist", "Marketing", "Omar Haddad", "Yogyakarta Studio", "2023-08-21", "L3 · Mid", 4, 10],
  ["Farhan Akbar", "Performance Marketer", "Marketing", "Omar Haddad", "Jakarta HQ", "2025-11-03", "L3 · Mid", 10, 10],
  ["Laras Ayuningtyas", "Brand Designer", "Marketing", "Omar Haddad", "Remote", "2026-01-19", "L3 · Mid", 10, 10, { type: "Contract" }],
  ["Galih Santoso", "Talent Acquisition Partner", "People Ops", "Ratna Wijaya", "Jakarta HQ", "2026-04-06", "L3 · Mid", 8, 10],
];

export const employees: Employee[] = rows.map(([name, title, department, lead, office, joined, level, annual, sick, extra], i) => ({
  id: idOf(name), code: `EMP-${String(241 + i * 37).padStart(5, "0")}`, name, title, department, lead, office, joined, level, annual, sick,
  type: "Full-time", status: "Active", email: emailOf(name), phone: `+62 800 0000 ${String(101 + i)}`, missingDocuments: [], ...extra,
}));

/** People who work here now. Offboarded people stay in the directory but are not counted. */
export const workforce = employees.filter((e) => e.status !== "Offboarded");
export const HEADCOUNT = workforce.length;

/** Headcount at the end of each month, August 2025 to July 2026, counted from the joining dates. Nobody left in this period. */
export const headcountByMonth = ["2025-08", "2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07"]
  .map((month) => workforce.filter((e) => e.joined.slice(0, 7) <= month).length);

export const directReports = (name: string) => workforce.filter((e) => e.lead === name).length;
/** Anyone with people reporting to them. Leads can’t claim overtime. */
export const isLead = (name: string) => directReports(name) > 0;

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-07-21" → "21 Jul 2026". Works on the text, so time zones can't shift the day. */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

export const TODAY = "2026-07-21";
