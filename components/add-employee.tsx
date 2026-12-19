"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { SelectField, TextField } from "@/components/form";
import { Icon } from "@/components/icon";
import { BackLink, Badge, Button, ButtonLink, Card, IconChip, Note, PageHeader } from "@/components/ui";
import { departments, documentTypes, employeeTypes, offices } from "@/lib/people";
import { useWork } from "@/lib/work-store";

const MAX_MB = 5;
const accept = ".pdf,.jpg,.jpeg,.png";
const empty = { first: "", last: "", email: "", phone: "", born: "", nationality: "", department: "", title: "", type: "Full-time", start: "", lead: "", office: "" };
type Form = typeof empty;
type DocId = (typeof documentTypes)[number]["id"];
type Files = Partial<Record<DocId, { name: string; size: string }>>;

const readableSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

function check(form: Form, taken: string[]) {
  const errors: Partial<Form> = {};
  if (!form.first.trim()) errors.first = "Enter a first name.";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = "Enter an email, like name@company.com.";
  else if (taken.includes(form.email.trim().toLowerCase())) errors.email = "Someone already uses this email.";
  if (form.phone && !/^\+?[\d\s()-]{8,20}$/.test(form.phone.trim())) errors.phone = "Use numbers only, like +62 812 0000 0000.";
  if (form.born && form.born > "2008-07-21") errors.born = "Employees must be at least 18.";
  if (!form.department) errors.department = "Choose a department.";
  if (!form.title.trim()) errors.title = "Enter a job title.";
  if (!form.start) errors.start = "Choose a start date.";
  if (!form.lead) errors.lead = "Choose a lead.";
  if (!form.office) errors.office = "Choose a work location.";
  return errors;
}

function Documents({ files, setFiles }: { files: Files; setFiles: (files: Files) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<DocId | null>(null);
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState("");
  const required = documentTypes.filter((d) => d.required);
  const added = required.filter((d) => files[d.id]).length;

  /** Puts each file in the chosen row, or in the row its name suggests, or in the first empty one. */
  function add(list: FileList | null, chosen: DocId | null) {
    const next = { ...files };
    const problems: string[] = [];
    for (const file of list ?? []) {
      const name = file.name.toLowerCase();
      if (!/\.(pdf|jpe?g|png)$/.test(name)) { problems.push(`${file.name} is not a PDF, JPG or PNG.`); continue; }
      if (file.size > MAX_MB * 1024 * 1024) { problems.push(`${file.name} is larger than ${MAX_MB} MB.`); continue; }
      const slot = chosen ?? documentTypes.find((d) => !next[d.id] && d.hints.some((h) => name.includes(h)))?.id ?? documentTypes.find((d) => !next[d.id])?.id;
      if (!slot) { problems.push(`There is no empty row left for ${file.name}.`); continue; }
      next[slot] = { name: file.name, size: readableSize(file.size) };
    }
    setFiles(next);
    setProblem(problems.join(" "));
  }

  function browse(id: DocId | null) {
    setTarget(id);
    if (picker.current) { picker.current.multiple = id === null; picker.current.click(); }
  }

  return (
    <Card title="Supporting documents" description={`PDF, JPG or PNG, up to ${MAX_MB} MB each.`} action={<Badge tone={added === required.length ? "success" : "info"}>{added} of {required.length} required</Badge>}>
      <input ref={picker} type="file" accept={accept} tabIndex={-1} aria-hidden="true" className="hidden" onChange={(e) => { add(e.target.files, target); e.target.value = ""; }} />
      <button
        type="button"
        onClick={() => browse(null)}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e: DragEvent) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files, null); }}
        className={`flex w-full flex-col items-center gap-1 rounded-2xl px-4 py-6 text-sm transition-colors ${over ? "bg-tonal" : "bg-subtle hover:bg-tonal"}`}
      >
        <span className="mb-2 grid size-10 place-items-center rounded-xl bg-surface"><Icon name="upload" /></span>
        <span className="font-medium">Drop files here or browse</span>
        <span className="text-xs text-ink-2">You can add several files at once</span>
      </button>
      <p role="alert" className={problem ? "mt-3 text-[13px] text-danger" : "hidden"}>{problem}</p>
      <ul className="mt-5 space-y-4">
        {documentTypes.map((d) => {
          const file = files[d.id];
          return (
            <li key={d.id} className="flex items-center gap-3">
              <IconChip name={d.icon} />
              <span className="min-w-0 flex-1 text-sm">
                <span className="block truncate font-medium">{d.label}</span>
                <span className="block truncate text-xs text-ink-2">{file ? `${file.name} · ${file.size}` : d.required ? "Required" : "Optional"}</span>
              </span>
              {file
                ? <button type="button" aria-label={`Remove ${d.label}`} onClick={() => setFiles({ ...files, [d.id]: undefined })} className="flex min-h-11 items-center gap-2 rounded-xl text-[13px] font-medium text-ink-2 hover:text-ink hover:underline"><Badge tone="success">Added</Badge><span className="max-sm:hidden">Remove</span><span className="sm:hidden" aria-hidden="true">✕</span></button>
                : <Button tone="secondary" aria-label={`Upload ${d.label}`} onClick={() => browse(d.id)} className="px-4">Upload</Button>}
            </li>
          );
        })}
      </ul>
      <Note className="mt-5">Missing a file? Create the employee now and add it later. In this demo, files stay in your browser and are never sent. Please use made-up details.</Note>
    </Card>
  );
}

export function AddEmployee() {
  const router = useRouter();
  const { employees, addEmployee } = useWork();
  const [form, setForm] = useState(empty);
  const [files, setFiles] = useState<Files>({});
  const [errors, setErrors] = useState<Partial<Form>>({});

  const bind = (key: keyof Form) => ({
    id: `new-${key}`, value: form[key], error: errors[key],
    onChange: (e: { target: { value: string } }) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: undefined }); },
  });
  const leads = employees.filter((e) => e.status === "Active" && /L[45]/.test(e.level)).map((e) => e.name);

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = check(form, employees.map((e) => e.email));
    setErrors(found);
    const first = (Object.keys(empty) as (keyof Form)[]).find((key) => found[key]);
    if (first) { document.getElementById(`new-${first}`)?.focus(); return; }
    const added = employees.filter((e) => e.id.startsWith("new-")).length + 1;
    const id = `new-${added}`;
    const annual = form.type === "Full-time" ? 5 : 0;
    addEmployee({
      id, code: `EMP-0${2000 + added}`, name: `${form.first.trim()} ${form.last.trim()}`.trim(), title: form.title.trim(), department: form.department,
      lead: form.lead, office: form.office, type: form.type, status: "Probation", joined: form.start, level: "Not set",
      email: form.email.trim().toLowerCase(), phone: form.phone.trim(), annual, sick: 10,
      missingDocuments: documentTypes.filter((d) => !files[d.id]).map((d) => d.id),
    });
    router.push(`/employees/profile?id=${id}`);
  }

  return (
    <form onSubmit={submit} noValidate autoComplete="off" className="flex flex-col gap-5">
      <BackLink href="/employees">Back to employees</BackLink>
      <PageHeader title="Add new employee" description="Fill in the details below to create an employee record." />
      <div className="grid grid-cols-1 items-start gap-5 min-[80rem]:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card title="Personal information" description="Basic contact and identity details.">
            <div className="grid items-start gap-x-5 gap-y-4 sm:grid-cols-2">
              <TextField label="First name" placeholder="e.g. Putri" {...bind("first")} />
              <TextField label="Last name (optional)" placeholder="e.g. Wulandari" {...bind("last")} />
              <TextField label="Email address" type="email" placeholder="name@company.com" {...bind("email")} />
              <TextField label="Phone number (optional)" type="tel" placeholder="+62 812 0000 0000" {...bind("phone")} />
              <TextField label="Date of birth (optional)" type="date" {...bind("born")} />
              <SelectField label="Nationality (optional)" placeholder="Select country" options={["Indonesia", "Malaysia", "Singapore", "Other"]} {...bind("nationality")} />
            </div>
          </Card>
          <Card title="Job details" description="Role, team and employment terms.">
            <div className="grid items-start gap-x-5 gap-y-4 sm:grid-cols-2">
              <SelectField label="Department" placeholder="Select department" options={departments} {...bind("department")} />
              <TextField label="Job title" placeholder="e.g. Product Designer" {...bind("title")} />
              <SelectField label="Employment type" options={employeeTypes} {...bind("type")} />
              <TextField label="Start date" type="date" {...bind("start")} />
              <SelectField label="Reports to" placeholder="Select lead" options={leads} {...bind("lead")} />
              <SelectField label="Work location" placeholder="Select office" options={offices} {...bind("office")} />
            </div>
          </Card>
        </div>
        <Documents files={files} setFiles={setFiles} />
      </div>
      <div className="flex justify-end gap-3">
        <ButtonLink href="/employees" tone="surface">Cancel</ButtonLink>
        <Button type="submit">Create employee</Button>
      </div>
    </form>
  );
}
