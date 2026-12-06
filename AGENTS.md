# AGENTS.md

## Project summary

- CampusEventHub helps students find campus events and college teams manage them.
- The API is an Express 5 and Mongoose 9 workspace in `apps/api`.
- The web client is a React 19 and Vite 7 workspace in `apps/web`.
- Root npm workspaces use one lockfile and the shared environment example.
- The application roles are `student`, `college_admin`, and `admin`.

## Folder map

| Path | Contents |
| --- | --- |
| `apps/api/src/common/` | Shared API middleware, models, and utilities |
| `apps/api/src/modules/` | API features, with routes, controllers, services, and models |
| `apps/api/tests/` | Jest unit and integration tests and shared helpers |
| `apps/web/src/features/` | Feature-specific React screens and components |
| `apps/web/src/components/` | Shared web components |
| `apps/web/src/services/` | Web API services |
| `scripts/` | Cross-platform Node.js project scripts |
| `.github/` | Contribution templates and GitHub automation |

## Commands

Run these commands from the repository root:

| Command | Purpose |
| --- | --- |
| `npm install && npm run dev` | Install workspaces and run API and web development servers |
| `npm test` | Run the fast unit suite |
| `npm run test:full` | Run unit and integration suites |
| `npm run lint` | Lint the web application |
| `npm run build` | Build the web application |
| `npm run seed` | Add development demo data |
| `npm run check:no-comments` | Check source files for disallowed comments |

## Standing rules

- No emojis in code, documentation, commit messages, workflows, issues, or logs.
- Do not add comments in files you write or edit. Exceptions are one short comment per variable in `.env.example`, the hidden title-format comment in issue templates, and ESLint directives.
- Use Windows PowerShell-compatible workflows. Scripts must be cross-platform Node.js; do not use Bash, `cp`, or `rm`.
- Work on one branch per phase. At phase end, summarize the changes and diff, run the app and tests, then stop for approval.
- Never push, merge, deploy, create GitHub secrets, or create GitHub issues.
- Use `git mv` for in-repository moves so Git can retain history.
- Do not invent commands, paths, or environment variables. Read the package manifests and code first.
- Mark provider limits or terms UNVERIFIED unless checked on a current official page.
- Think before coding, state assumptions, and resolve ambiguity before implementation.
- Prefer the simplest complete implementation. Avoid unrequested features, abstractions, and configurability.
- Make surgical changes only. Do not reformat adjacent code or remove unrelated dead code. Every changed line must support the requested work.
- For each task, use a short `step -> verify: check` plan and iterate until the check passes.
- Never create or edit `.env`; never commit secrets.
- Never run the seed against a non-local database.
- Keep changes within the claimed issue and preserve intended behavior.
- Follow the feature-folder structure in `apps/api/src/modules/<feature>` and `apps/web/src/features/<feature>`.
- Use only the roles `student`, `college_admin`, and `admin`.

## Karpathy guidelines

1. Think before coding. State assumptions. If uncertain, ask. If several interpretations exist, present them instead of picking silently. If a simpler approach exists, say so. If something is unclear, stop, name it, ask. Never invent commands, paths or env vars: read package.json files and the code first.
2. Simplicity first. Minimum code that solves the problem. No features beyond what was asked, no abstractions for single-use code, no unrequested configurability, no error handling for impossible cases. If 200 lines could be 50, rewrite.
3. Surgical changes. Touch only what the request requires, match existing style, and mention unrelated dead code instead of deleting it. Remove only imports and variables your change made unused. Every changed line must trace to the task. Phase 2 moves and splits files; Phase 4 strips comments.
4. Goal-driven execution. For each phase, write a short plan as `step -> verify: check` and loop until each check passes.
