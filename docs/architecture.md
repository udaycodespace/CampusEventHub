# Architecture

CampusEventHub is an npm-workspaces monorepo. The API and web application are separate workspaces, with shared development commands and one root lockfile.

## System overview

```mermaid
flowchart LR
  Roles["student<br/>college_admin<br/>admin"] --> Browser["Browser"]
  Browser --> Web["React 19 and Vite 7<br/>apps/web"]
  Web -->|/api requests with HttpOnly cookie| API["Express 5 API<br/>apps/api"]
  API --> Routes["Feature routes and controllers"]
  Routes --> Features["Auth, colleges, events,<br/>registrations, dashboards,<br/>comments, feedback,<br/>notifications, media"]
  Features --> Mongo["MongoDB through Mongoose 9"]
  API --> Common["Shared middleware,<br/>models, and utilities"]
  Features --> Common
  Features --> Email["Email and notification services"]
  Features --> Media["Uploads and Cloudinary"]
```

In development, Vite proxies `/api` and `/uploads` requests to the API. The configured Vercel routing keeps those paths on one browser origin in a deployment. The API uses cookie-based authentication and checks permissions by the existing `student`, `college_admin`, and `admin` roles.

## Workspace map

| Path | Responsibility |
| --- | --- |
| `apps/api/src/common/` | Shared API middleware, models, and utilities |
| `apps/api/src/modules/auth/` | Authentication, profiles, and user administration |
| `apps/api/src/modules/colleges/` | College records and administration |
| `apps/api/src/modules/events/` | Event management, moderation, and scheduled jobs |
| `apps/api/src/modules/registrations/` | Registration, waitlists, attendance, and registration services |
| `apps/api/src/modules/dashboards/` | Student, college-admin, and admin dashboard data |
| `apps/api/src/modules/comments/` | Event comments |
| `apps/api/src/modules/feedback/` | Event feedback and feedback analytics |
| `apps/api/src/modules/notifications/` | User notifications |
| `apps/api/src/modules/media/` | Media upload routes |
| `apps/api/tests/` | Jest unit and integration tests and shared helpers |
| `apps/web/src/features/` | Feature-specific React screens and components |
| `apps/web/src/components/` | Shared React UI |
| `apps/web/src/services/` | Client API services |
| `apps/web/src/assets/` | Assets imported into the web bundle |
| `apps/web/public/images/` | Images served directly by the web app |
| `scripts/` | Cross-platform Node.js scripts |
| `.github/` | Issue templates, pull request templates, and automation |

The root scripts address the API and web workspaces by their npm package names, `backend` and `frontend`, even though their directories are `apps/api` and `apps/web`.

## Asset locations

Use `docs/assets/` for repository documentation assets such as the README logo, captured screenshots, and exported diagrams. Add `screenshots/` or `diagrams/` subfolders only when they contain real files. Do not add empty placeholder folders.

Keep application assets in their existing web locations: imported assets belong in `apps/web/src/assets/`, and runtime-served images belong in `apps/web/public/images/`. In particular, `campus_life_professional.png` is used as a fallback image by the landing page and event/dashboard screens; do not remove or move it without updating and verifying those references.

## Runtime and integrations

- The web client sends relative `/api` requests and includes credentials for cookie-based authentication.
- The API feature modules use Mongoose models to read and update MongoDB data.
- Notifications and email are shared services used by features such as registration and event reminders.
- Production media storage requires Cloudinary configuration; local development can use the configured local upload path.
- Scheduled event jobs handle waitlist cleanup, event reminders, and no-show processing. Production scheduling is configured through GitHub Actions; the in-process scheduler is for development.

The deployment files are configuration only until the services and database are set up. See [deployment.md](deployment.md) for the provider comparison and manual setup requirements.
