# Code and contribution standards

Follow these standards for changes in this repository. Read [CONTRIBUTING.md](../CONTRIBUTING.md) for the complete issue-to-pull-request workflow and [AGENTS.md](../AGENTS.md) for repository-wide rules.

## Scope and ownership

- Work on one claimed issue per pull request and keep the change focused.
- If all suitable issues are claimed, read the codebase and propose a small scoped task, or ask [@udaycodespace](https://github.com/udaycodespace) for an available task. Wait for confirmation before starting work that could overlap another contributor.
- Keep API features under `apps/api/src/modules/<feature>/` and shared code under `apps/api/src/common/`.
- Keep web features under `apps/web/src/features/<feature>/`; put reusable UI in `apps/web/src/components/` and API clients in `apps/web/src/services/`.
- Preserve the application roles `student`, `college_admin`, and `admin`.
- Use existing helpers, naming, formatting, and error-handling patterns. Avoid unrelated changes.

## Source and repository rules

- Do not add code comments. The repository's comment guard enforces this for source files.
- Do not add emojis to code, documentation, commits, workflows, issues, or logs.
- Never create or edit `.env` files or commit credentials, tokens, or other secrets.
- Do not run the seed against a non-local database.
- Scripts must use cross-platform Node.js APIs. Keep contributor commands compatible with Windows PowerShell; do not add Bash-only commands or use `cp` and `rm`.
- Do not push, merge, deploy, create GitHub secrets, or create GitHub issues as part of a code change.

## Tests and checks

Run checks from the repository root:

| Command | Coverage |
| --- | --- |
| `npm test` | Fast API unit tests |
| `npm run test:full` | API unit and integration tests |
| `npm run lint` | Web ESLint checks |
| `npm run build` | Web production build |
| `npm run check:no-comments` | Source comment guard |

Add or update focused tests for behavior changed by the pull request. Report failing checks accurately and distinguish existing baseline failures from failures introduced by the change.

## Pull requests

- Use one logical change per commit and one issue per pull request.
- Keep pull requests small enough to review and describe the user-visible outcome.
- Include `Closes #<number>` and follow the repository pull request title format.
- Respond to review feedback and unclaim work if you need to stop.
