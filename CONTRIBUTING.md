# Contributing

## How to contribute

**The path:** `available` issue -> `/claim` -> assignment -> fork and branch -> change and test -> pull request -> review and merge.

1. Read the [README](README.md). Starring the repository is optional.
2. Choose an open issue labelled `available` at a level that suits you. Comment `/claim` and wait for the bot to assign it. Only assigned contributors can pass the pull request issue check.
3. Fork the repository, clone your fork, then add the original repository as `upstream`:

   ```text
   git clone https://github.com/<your-username>/CampusEventHub.git
   cd CampusEventHub
   git remote add upstream https://github.com/udaycodespace/CampusEventHub.git
   ```

4. Fetch the upstream branch and create a branch for the issue:

   ```text
   git fetch upstream
   git checkout -b <type>/<issue-number>-<short-slug> upstream/main
   ```

   Examples: `bug/42-login-mobile`, `docs/58-windows-setup`, `feature/71-event-date-filter`.
5. From the repository root, install dependencies and start the app. Make your change, then run the relevant checks:

   ```text
   npm install && npm run dev
   npm test
   npm run lint
   ```

   The existing web lint baseline reports 75 errors and 5 warnings. Do not add lint problems; mention this baseline if lint still fails. CI also runs the build and comment guard.
6. Make one logical change per commit. Use `<type>(<scope>): <what and why>` with a type from `fix`, `feat`, `docs`, `style`, `refactor`, `test`, `perf`, or `chore`.
7. Push your branch to your fork, open a pull request against `main`, fill in the pull request template, and include `Closes #<number>` for the issue. The issue must remain assigned to you:

   ```text
   git push -u origin <type>/<issue-number>-<short-slug>
   ```

8. Respond to review feedback. Rebase on `upstream/main` if needed. The enforced PR title format is `[type] area: action outcome`, for example `[docs] setup: clarify Windows install steps`.
9. If you are stuck or need to stop, comment `/unclaim`. The bot warns after 5 inactive days and releases the claim after 7 inactive days unless there is a linked open pull request.

## Rules

- Keep one issue per pull request and keep pull requests small.
- Do not add code comments, emojis, `.env` files, or secrets.
- AI assistants are allowed, but you must understand and test every change you submit.
- Follow [AGENTS.md](AGENTS.md), keep changes within the claimed issue, and use the existing feature-folder structure.
- Do not run the seed against a non-local database.
- Security problems must never be reported in public issues. Questions belong in [Discussions](https://github.com/udaycodespace/CampusEventHub/discussions).

## First run and development seed

The root `npm run dev` setup creates `.env` from `.env.example` if needed and generates `JWT_SECRET`. Set `MONGO_URI` in the root `.env` for persistent local data. If it is empty, the development runner offers an opt-in in-memory MongoDB session; the default answer is no and all data is lost when that process stops. The in-memory option is never available in production.

Optional Cloudinary settings enable remote image storage. Optional `EMAIL_*` settings enable outgoing email. Do not commit `.env`.

Run `npm run seed` locally. It creates disposable demo accounts and prints their local-only password. All seeded accounts share that run's password; running the seed again changes it. Do not use these accounts on a deployed service. The seed accepts local MongoDB or an Atlas development database whose exact host and database are explicitly allowed with `DEV_SEED_ALLOWED_ATLAS_HOST` and `DEV_SEED_ALLOWED_ATLAS_DATABASE` in the root `.env`.

| Role | Active demo login |
| --- | --- |
| Superadmin | `dev.superadmin@campuseventhub.example.com` |
| College admin | `dev.admin.nvc@campuseventhub.example.com` |
| Student | `dev.student.01@campuseventhub.example.com` |

Pending and unverified demo users are intentionally blocked by the application's existing approval and verification rules.

## Issue types

- **Bug:** crash or error, incorrect output or data, a button, form, or link that does not work, browser- or device-specific behavior, incorrect API response, or missing validation.
- **Feature:** new page, endpoint, filter, search, sort, integration, or setting.
- **Docs:** README, setup guide, API documentation, typos, broken links, or FAQ.
- **UX/UI:** layout or spacing, mobile behavior, loading or empty states, error messages, form flow, or consistent styles.
- **Accessibility:** keyboard access, ARIA labels, contrast, alternative text, focus, or form labels.
- **Tests:** unit, API, component, or end-to-end coverage, or flaky tests.
- **Performance:** slow pages, heavy queries or missing indexes, bundle size, lazy loading, re-renders, or pagination.
- **Refactor:** split files, remove duplication, rename or move code, remove verified dead code, or improve error handling without changing intended behavior.

Security issues are never public issues. Questions go to [Discussions](https://github.com/udaycodespace/CampusEventHub/discussions).

## Issue titles

Use `[TYPE] AREA: VERB OBJECT (STATE) -> WHO gets OUTCOME` for issue titles. Choose a verb that describes the result:

| Type | Suggested verbs |
| --- | --- |
| Bug | fix, prevent, stop, restore, correct |
| Feature | add, allow, enable, support |
| Docs | document, explain, clarify, update |
| UX/UI | show, simplify, align, guide |
| Accessibility | label, announce, enable keyboard on, describe |
| Tests | cover, stabilise, verify |
| Performance | speed up, reduce, cache, paginate, lazy-load |
| Refactor | split, extract, merge, rename, centralise |

Examples:

- `[bug] auth: prevent duplicate login requests (on slow networks) -> student can sign in once`
- `[feature] events: add date filter (on event search) -> student can find upcoming events`
- `[docs] setup: clarify env startup (on Windows PowerShell) -> contributor can run project`
- `[ux] events: show empty state (when no events match) -> student knows how to continue`
- `[a11y] auth: label email field (for screen readers) -> student can identify the field`
- `[tests] registrations: cover waitlist promotion (after cancellation) -> organiser can trust capacity`
- `[perf] events: paginate event listing (for large colleges) -> student can browse quickly`
- `[refactor] dashboards: split analytics panel (without changing behaviour) -> contributors can work independently`

PR titles use the shorter enforced format `[type] area: action outcome`. Supported types are `bug`, `feature`, `docs`, `ux`, `a11y`, `tests`, `perf`, `refactor`, and `chore`. The PR must include `Closes #<number>` and the linked issue must be assigned to its author.

## Writing a test

Place tests under `apps/api/tests/unit` or `apps/api/tests/integration`, mirroring the source path. Use Jest and assert observable behavior. For example, the safety helper has a unit test at `apps/api/tests/unit/common/utils/devSeedSafety.test.js`:

```js
import { assertSafeDevSeedTarget } from "../../../../src/common/utils/devSeedSafety.js";

test("allows a local MongoDB database", () => {
  expect(
    assertSafeDevSeedTarget({
      nodeEnv: "development",
      mongoUri: "mongodb://127.0.0.1:27017/campuseventhub-dev",
    })
  ).toEqual({ kind: "local", databaseName: "campuseventhub-dev" });
});
```

Run `npm test` for unit tests or `npm run test:full` for unit and integration tests.

## After you raise an issue

Maintainers review new issues, add `needs triage`, and move suitable issues to `available` with an effort-level label. Contributors can then claim an available issue, open a linked pull request, respond to review, and wait for merge. Claims with no activity or linked open pull request are released after 7 days. No response-time promise is made for general issues.

See [SECURITY.md](SECURITY.md) for private vulnerability reporting and [LICENSE](LICENSE) for licensing.
