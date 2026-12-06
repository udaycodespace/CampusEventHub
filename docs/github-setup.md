# GitHub repository setup

## Branch protection

In repository settings, add a branch protection rule or ruleset for `main`:

- Require a pull request before merging.
- Require at least one approving review.
- Require review from Code Owners.
- Require the `ci`, `pr-title`, and `pr-checks` status checks. Select the exact check names shown after the workflows have run.
- Allow squash merging only.
- Enable automatic branch deletion after merging in the pull request settings.

## Repository settings to enable manually

- Actions: allow `actions/checkout`, `actions/setup-node`, `actions/github-script`, `actions/labeler`, `actions/first-interaction`, `EndBug/label-sync`, and `gitleaks/gitleaks-action` if the repository restricts Marketplace actions. Keep the default `GITHUB_TOKEN` permission read-only; each workflow requests only its required permissions. The claim workflow needs issue write access.
- Actions: allow the `pull_request_target` event for `.github/workflows/labeler.yml`, `.github/workflows/pr-title.yml`, `.github/workflows/pr-checks.yml`, and `.github/workflows/first-interaction.yml` if the repository's event policy blocks it. These workflows do not check out or execute pull request code. GitHub's current public-repository policy blocks this event by default unless the workflow is explicitly allowed: https://github.com/blog/changelog/2026-12-02-github-actions-will-block-pull-request-target-by-default-in-affected-public-repo/
- Discussions: enable the Discussions feature and create the desired categories.
- Private vulnerability reporting: enable it under Code security and analysis so the issue-template link can accept reports.
- Secret scanning: enable it under Code security and analysis.
- Push protection: enable it under Code security and analysis.
- Topics: add repository topics from the About section.
- Social preview: upload the repository's social preview image in repository settings.
- Labels: run the `sync-labels` workflow once after Actions are enabled.

Secret scanning and push protection availability depends on the repository's account and plan; eligibility for this repository is UNVERIFIED. The Gitleaks Action documentation says organization-owned repositories require its license secret while personal-account repositories do not; the owner type for this repository has not been verified. No GitHub secrets were created.

## Testing issue claims

After labels are synced, create a temporary issue manually and add the `available` label. To test the good-first-issue limit, also add `good first issue`.

1. Comment `/claim` as your GitHub account.
2. Verify you become the assignee, `available` is replaced by `claimed`, and the bot confirms the seven-day limit.
3. Comment `/unclaim` and verify your assignment is removed and `available` returns.
4. Repeat on separate available issues to verify the two-active-claim limit and the one-active-good-first-issue limit.
5. Close the temporary issue when finished. The daily inactivity workflow can be tested after the 5-day warning and 7-day expiry windows; it skips issues with a linked open pull request.
