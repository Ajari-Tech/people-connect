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
| Leave: managers to approve | Approve, decline and undo |
| Leave: staff to monitor | Filter, remind and reassign |
| Leave: history | Lists decided requests |
| Employees, Attendance, Overtime, Payroll, Reports, Settings | Placeholder pages |

Changes are kept in memory only. Reloading the page resets them.

## Where things are

- `app/` pages
- `components/` shared interface parts
- `lib/data.ts` sample data
- `lib/leave-store.tsx` leave decisions and reminders
- `app/globals.css` colours and other design tokens

## Deploy

The app is hosted on Cloudflare Workers as static files. Cloudflare rebuilds it after every commit to `main`.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Settings file: `wrangler.jsonc`. The project name in Cloudflare must match `name` in that file.

Keep Cloudflare Access turned on for the site, so only invited people can open it.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
