# Ajari Teamly

HR app for attendance, leave requests and approvals. Built with Next.js, React and Tailwind CSS.

> **This is a demo.** The sign-in page accepts any email and password, and every screen is open to anyone who has the address. All names and numbers are made up. Do not add real employee data until real sign-in and access rules are in place.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## What works

| Screen | Status |
| --- | --- |
| Sign in | Design and form checks work, with no real accounts |
| Dashboard | Works with sample data |
| Leave: leads to approve | Approve, decline and undo |
| Leave: staff to monitor | Filter, remind and reassign |
| Leave: history | Lists decided requests |
| Request leave | Counts working days, checks the balance, cancel |
| Employees and profile | Search, filter, export, add and edit |
| Attendance | Monitor each day, fix wrong records (People team only), recap per person, close the month |
| Overtime | Staff only: follow claims, remind, reassign, history. Leads are not eligible |
| Reports | Four reports with CSV export |
| Settings and Help | Organization, members, notifications, approval rules, searchable answers |

Not built yet: leave balance ledger, offboarding, billing and integrations.

Changes are kept in memory only. Reloading the page resets them.

## Where things are

- `app/` pages
- `components/` shared interface parts
- `lib/data.ts`, `lib/people.ts`, `lib/attendance.ts` sample data
- `lib/leave-store.tsx` leave decisions and reminders
- `lib/work-store.tsx` everything else that changes while you use the app
- `app/globals.css` colours and other design tokens

## Deploy

The app is hosted on Cloudflare Workers as static files. Once the repository is connected in Cloudflare, every commit to `main` rebuilds it. Until then, upload the `out` folder from `npm run build` by hand.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Settings file: `wrangler.jsonc`. The project name in Cloudflare must match `name` in that file.

The site is public and shows sample data only. Turn on Cloudflare Access and add real sign-in before using real employee data.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
