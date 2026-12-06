# CampusEventHub

<div align="center">
  <img src="./docs/assets/logo.svg" alt="CampusEventHub logo" width="400">

  <p><strong>Where college events actually happen.</strong></p>

  <p>
    <a href="https://github.com/udaycodespace/CampusEventHub/commits/main"><img alt="Last commit" src="https://img.shields.io/github/last-commit/udaycodespace/CampusEventHub?style=for-the-badge&color=0f766e"></a>
    <a href="https://github.com/udaycodespace/CampusEventHub/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/udaycodespace/CampusEventHub?style=for-the-badge&color=2563eb"></a>
    <a href="https://github.com/udaycodespace/CampusEventHub/pulls"><img alt="Open pull requests" src="https://img.shields.io/github/issues-pr/udaycodespace/CampusEventHub?style=for-the-badge&color=7c3aed"></a>
    <a href="https://github.com/udaycodespace/CampusEventHub/graphs/contributors"><img alt="Contributors" src="https://img.shields.io/github/contributors/udaycodespace/CampusEventHub?style=for-the-badge&color=ea580c"></a>
  </p>

  <p>
    <img alt="Node.js 22.12 or newer" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?style=for-the-badge&logo=node.js&logoColor=white">
    <img alt="Express 5" src="https://img.shields.io/badge/Express-5-111827?style=for-the-badge&logo=express&logoColor=white">
    <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white">
    <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646cff?style=for-the-badge&logo=vite&logoColor=white">
    <img alt="Mongoose 9" src="https://img.shields.io/badge/Mongoose-9-880000?style=for-the-badge&logo=mongoose&logoColor=white">
    <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white">
  </p>

  <p>Events get lost across WhatsApp statuses, Instagram stories, forwarded emails, and disconnected forms. CampusEventHub gives students one place to discover and register for campus events, and gives college teams tools to manage participation and attendance.</p>

  <p>
    <a href="https://github.com/udaycodespace/CampusEventHub/issues?q=is%3Aissue%20is%3Aopen%20label%3Aavailable">Available issues</a> ·
    <a href="https://github.com/udaycodespace/CampusEventHub/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22">Good first issues</a> ·
    <a href="CONTRIBUTING.md">Contributing guide</a>
  </p>
</div>

## Get to Know CampusEventHub

Watch our 20-second introduction to understand the vision behind the project, what we're building, and why it matters.

https://github.com/user-attachments/assets/e62230b3-c879-40fb-9fae-c64d50421e19

## The problem

Campus event announcements can be scattered across social posts, messages, and separate registration forms. Students may miss them, while organizers have to piece together registrations and attendance.

```mermaid
flowchart LR
  Event(["Event announced"]) --> WhatsApp["WhatsApp groups"]
  Event --> Social["Instagram stories"]
  Event --> Email["Forwarded emails"]
  Email --> Forms["Separate forms"]
  WhatsApp --> Missed["Students may miss details"]
  Social --> Missed
  Forms --> Split["Registration data is scattered"]
  Missed --> Empty(["Lower event discovery"])
  Split --> Manual(["Manual attendance tracking"])
```

| Area | The challenge |
| --- | --- |
| Discovery | Students may never see an event announcement |
| Registration | Separate forms make capacity and duplicate sign-ups harder to manage |
| Attendance | Organizers need a shared place to track who attended |
| Follow-through | Feedback and event outcomes are harder to compare across events |

## How it works

Students browse events and register through the web app. Available seats are confirmed immediately; when an event is full, the student is placed on its waitlist. If a confirmed student cancels in time, the next waitlisted student can be promoted automatically.

See the [registration sequence](docs/sequence.md) for the request paths and follow-up flows.

## Who uses it

| Role | What they can do |
| --- | --- |
| `student` | Browse events, register, join a waitlist, receive event reminders, and leave feedback after attending |
| `college_admin` | Create and manage events, review registrations, and mark attendance as attended or no-show |
| `admin` | Oversee colleges, users, events, moderation, and platform analytics |

Attendance is marked through the registration-management flow. QR check-in is not currently implemented.

## Features

- Event discovery, details, creation, and management.
- Capacity-aware registrations, waitlists, and waitlist promotion.
- Email and in-app notifications, including 24-hour and 1-hour event reminders.
- Student and college-admin approvals.
- Attendance tracking, event feedback, and dashboards for all three roles.
- Admin moderation and platform analytics.

## Screenshots

Product screenshots and a demo recording are not available yet. The logo above is branding, not a product screenshot. When captures are ready, store README screenshots in `docs/assets/screenshots/`; the app's campus-life fallback image is used by UI screens and is not a screenshot.

## Tech stack

| Area | Technologies |
| --- | --- |
| Workspace | npm workspaces, Node.js 22.12 or newer |
| API | Express 5, Mongoose 9, MongoDB, Jest, SuperTest |
| Web | React 19, Vite 7, React Router 7, Tailwind CSS 4 |

## Architecture

```mermaid
flowchart LR
  People["student<br/>college_admin<br/>admin"] --> Browser["Browser"]
  Browser --> Web["React web app<br/>apps/web"]
  Web -->|Cookie-authenticated /api requests| API["Express API<br/>apps/api"]
  API --> Modules["Feature modules"]
  Modules --> MongoDB["MongoDB<br/>Mongoose"]
  API --> Common["Shared middleware<br/>and utilities"]
  Modules --> Common
```

See [architecture.md](docs/architecture.md) for module boundaries and the asset-location plan.

## Roadmap

These are priorities, not delivery-date commitments. Work is coordinated through [available issues](https://github.com/udaycodespace/CampusEventHub/issues?q=is%3Aissue%20is%3Aopen%20label%3Aavailable).

1. Capture real product screenshots and a short demo recording.
2. Verify a safe demo-database network path before publishing the configured deployment.
3. Keep expanding tests around the main student and college-admin flows.

## Run locally

- Node.js 22.12 or newer; Node 24.14.1 is selected by `.nvmrc`.
- A local MongoDB URI is recommended. The development command can offer temporary in-memory MongoDB; data is lost when that process stops.

Run `npm install && npm run dev` from the repository root. Setup creates the root `.env` from `.env.example` and generates `JWT_SECRET` when needed. Set `MONGO_URI` for persistent data; Cloudinary and SMTP settings are optional.

## Development logins

Run `npm run seed` locally. It creates disposable demo accounts and prints their local-only password. All seeded accounts share that run's password; running the seed again changes it. Do not use these accounts on a deployed service.

| Role | Email |
| --- | --- |
| `admin` | `dev.superadmin@campuseventhub.example.com` |
| `college_admin` | `dev.admin.nvc@campuseventhub.example.com` |
| `student` | `dev.student.01@campuseventhub.example.com` |

Pending and unverified demo accounts cannot sign in until approved or verified.

## Contribute

1. Choose an `available` issue at a level that suits you.
2. Comment `/claim` and wait for assignment before starting.
3. Fork the repository, create an issue branch, and keep the change focused on that issue.
4. Run relevant checks and open a pull request with `Closes #<number>`.
5. Respond to review feedback. Comment `/unclaim` if you need to stop.

If all suitable issues are claimed, feel free to read the codebase and propose a small, well-scoped task, or ask [@udaycodespace](https://github.com/udaycodespace) for an available task. Wait for confirmation before starting work that could overlap someone else's changes.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the full fork, branch, testing, and review flow. Questions belong in [Discussions](https://github.com/udaycodespace/CampusEventHub/discussions); security reports belong in [SECURITY.md](SECURITY.md), not public issues.

## Project practices

- Keep changes within the claimed issue, use the existing feature folders, and preserve the roles `student`, `college_admin`, and `admin`.
- Do not add code comments, emojis, `.env` files, or secrets.
- Do not run the seed against a non-local database.
- Keep pull requests small, test changes, and report known validation failures accurately.
- AI assistants are allowed, but contributors are responsible for understanding and testing their changes.

See [code-standards.md](docs/code-standards.md) for repository conventions.

## Project structure

| Path | Purpose |
| --- | --- |
| `apps/api/src/common/` | Shared API middleware, models, and utilities |
| `apps/api/src/modules/<feature>/` | API feature routes, controllers, services, and models |
| `apps/api/tests/` | Jest unit and integration tests and shared helpers |
| `apps/web/src/features/<feature>/` | Feature-specific React screens and components |
| `apps/web/src/components/` | Shared web UI |
| `apps/web/src/services/` | Web API services |
| `apps/web/public/images/` | Runtime-served web images |
| `docs/assets/` | README logo, documentation screenshots, and exported diagrams |
| `scripts/` | Cross-platform Node.js project scripts |
| `.github/` | Issue and pull request templates and automation |

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the API and web client together |
| `npm test` | Run the fast unit suite |
| `npm run test:full` | Run unit and integration suites |
| `npm run lint` | Lint the web application |
| `npm run build` | Build the web application |
| `npm run seed` | Add safe development demo data |
| `npm run check:no-comments` | Check source files for disallowed comments |

## Demo deployment

The public demo uses a separate database containing dummy data only. It resets weekly; never enter real or sensitive information. The API may wake slowly after idle periods, and keep-alive pings are best-effort. Scheduled workflows can be delayed or skipped and run only from the default branch. GitHub may disable schedules in public repositories after 60 days without repository activity.

Monthly, confirm the keep-alive, job, and demo-reset workflows remain enabled. See [docs/deployment.md](docs/deployment.md) for the provider comparison, manual setup, and uptime-monitor instructions.

This project uses the [MIT License](LICENSE). If CampusEventHub is useful to you, consider starring the repository.
