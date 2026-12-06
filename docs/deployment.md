# Free demo deployment

Deployment configuration and instructions only. No service has been deployed and no GitHub variables or secrets have been created. Provider details below were checked against official pages on 2026-12-06; pricing and terms can change.

## Stack and host comparison

Use Vercel for the static React/Vite web build, a dedicated MongoDB Atlas free cluster for dummy demo data, and Render for the Express API. The Vercel rewrites keep browser API and upload requests on the Vercel origin.

| API host | Sleeps when idle | Card and free allowance | Assessment |
| --- | --- | --- | --- |
| Render | Free web services sleep after 15 minutes without inbound traffic. | No card required; 750 free instance hours per workspace each calendar month. | Recommended for the simplest no-card setup. A 5-minute keep-alive would use about 720 hours in a 30-day month or 744 in a 31-day month, leaving little room under the shared 750-hour allowance. |
| Koyeb | The free web instance scales to zero after one hour; this cannot be disabled on that instance. | Card required, with a temporary $29 authorization hold. One free web service per organization, with 512 MB RAM, 0.1 vCPU, and 2 GB SSD. A monthly free-hours limit is not stated: UNVERIFIED. | Small free allocation, but it still sleeps and requires a card. |
| Fly.io | Autostop/autostart is configurable; the default `fly launch` HTTP service configuration scales to zero after no traffic for several minutes. | Card required; $5 usage credit each month on the Free plan. No fixed monthly free-hours allowance. | More configuration and billing uncertainty for this demo; a ping can keep Machines active and use the monthly credit. |
| Railway | Free services sleep after 5–10 minutes without outbound traffic and wake on a request. A service that keeps sending traffic stays awake. | No card required; $5 resource usage credit each month. No fixed monthly free-hours allowance. | Could work for a small demo, but a continuously pinged service can use its limited credit. |

Render is the recommendation, not a guarantee of uninterrupted free hosting. The 5-minute keep-alive can keep the API awake and consume almost all of the 750 shared monthly hours. Provider docs describe the idle behavior, but I did not verify that synthetic requests to prevent sleep are permitted by their current terms; keep-alive terms are UNVERIFIED for all compared hosts.

Sources:

- [Render free services](https://render.com/docs/free)
- [Render Node.js hosting](https://render.com/hosting/nodejs)
- [Render outbound IP addresses](https://render.com/docs/outbound-ip-addresses)
- [Koyeb scale-to-zero](https://www.koyeb.com/docs/run-and-scale/scale-to-zero)
- [Koyeb pricing FAQ](https://www.koyeb.com/docs/faqs/pricing)
- [Fly.io pricing](https://fly.io/pricing/)
- [Fly.io autostop/autostart](https://docs.fly.io/launch/autostop-autostart/)
- [Railway Free plan](https://docs.railway.com/pricing/free-plan)
- [MongoDB Atlas free clusters](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/)
- [MongoDB Atlas IP access list security](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
- [GitHub-hosted runner IP addresses](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-githubs-ip-addresses)

Create a separate Atlas free cluster for the public demo. Atlas documents a 0.5 GB storage limit for M0 clusters. Do not point Render or the reset workflow at a personal, production, or development database. The weekly reset drops the selected database and repopulates it with the existing dummy seed.

The reset workflow connects from a GitHub-hosted runner, not from Render. Atlas must allow that runner's egress for direct seeding. GitHub-hosted runner addresses are dynamic, and GitHub does not recommend IP allowlisting without regular monitoring. I have not verified a safe, durable free-tier allowlist setup for the scheduled reset: UNVERIFIED. Do not use `0.0.0.0/0`; Atlas warns that it permits access from anywhere. Until a safe runner network path is configured, the scheduled reset may fail. An API-hosted reset route would avoid direct GitHub-to-Atlas access but is not part of this phase.

## Health and same-origin cookies

`GET /api/health` returns exactly `status`, `uptime`, and `db`. It returns HTTP 200 when Mongoose is connected and HTTP 503 otherwise. It does not expose connection details or secrets.

The browser calls relative `/api` URLs. Vercel routes `/api/*` and `/uploads/*` to `API_ORIGIN`, so the browser continues to use one HTTPS origin. Keep the existing HttpOnly, SameSite=Strict cookie behavior; the proxy avoids cross-site cookies and does not require `SameSite=None`. The API already trusts one proxy hop. Set `FRONTEND_URL` on the API to the Vercel web origin for CORS and links.

The route `env` allowlist in `vercel.json` expands `API_ORIGIN` at request time. Vercel documents environment-variable expansion for `routes`; its ordinary `rewrites` examples use a literal destination. See [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json) and [Vercel rewrites](https://vercel.com/docs/routing/rewrites).

Production startup requires `CRON_SECRET` and all three Cloudinary settings. Local disk upload fallback remains available outside production; production refuses to start without Cloudinary configuration.

## Scheduled jobs

The internal POST endpoints are:

| Endpoint | GitHub schedule | UTC meaning |
| --- | --- | --- |
| `/api/internal/jobs/waitlist-cleanup` | `13,43 * * * *` | Every 30 minutes at :13 and :43 |
| `/api/internal/jobs/reminders` | `17 * * * *` | Hourly at :17 |
| `/api/internal/jobs/no-show` | `30 19 * * *` | Daily at 19:30 UTC, which is 01:00 IST the next day |

Each request must include the `x-cron-secret` header. The API compares SHA-256 digests with Node's constant-time comparison and returns 401 for a missing or incorrect secret. The internal job paths do not receive CORS headers. Event jobs use persistent flags and conditional updates to avoid repeated reminder and no-show effects. Reminder flags are claimed before delivery, so an interrupted send may need manual review rather than automatic retry. The in-process `node-cron` schedules run only in development; production jobs are called by GitHub Actions.

The scheduled job workflow uses `github.event.schedule` through the `SCHEDULED_CRON` environment variable. Manual runs offer a `job_name` choice. The API URL must be an HTTPS origin without a path. Run a manual job only after the API and its demo database are ready.

## Keep-alive and external monitor

The `keepalive` workflow runs `curl` against `${API_URL}/api/health` every five minutes and supports manual dispatch. It does not check out repository code or use secrets. It is best-effort: GitHub may delay or drop scheduled runs during high load. Schedule events run only from the default branch. GitHub automatically disables scheduled workflows in public repositories after 60 days without repository activity.

Set up an external backup monitor:

1. Create a free account at [UptimeRobot](https://uptimerobot.com/).
2. Add a new HTTP(s) monitor for `https://<api-host>/api/health`, using the API URL configured in GitHub.
3. Set the interval to five minutes and configure an email alert contact.
4. Save the monitor and confirm its first check returns HTTP 200.
5. If the monitor alerts, inspect Render's service health and the Atlas connection before changing secrets or databases.

UptimeRobot currently documents 50 free monitors and a five-minute free interval on its [pricing page](https://uptimerobot.com/pricing/). A monitor request may keep an idle API awake, using the same Render instance hours as the workflow. Whether using automated monitors to prevent sleep is permitted by a host's current terms is UNVERIFIED.

GitHub documents default-branch-only schedules, possible delays or dropped runs, and automatic disabling after 60 days without repository activity in [workflow troubleshooting](https://docs.github.com/actions/how-tos/troubleshoot-workflows) and [workflow disabling](https://docs.github.com/actions/managing-workflow-runs/disabling-and-enabling-a-workflow).

## Email options

Real sending requires a domain you own and have verified with the email provider. Render Free blocks outbound SMTP on ports 25, 465, and 587. Use an alternate provider-supported port and verify connectivity after deployment; Render connectivity on ports 2525 and 2587 has not been tested.

| Provider | Verified free allowance | SMTP |
| --- | --- | --- |
| Brevo | Up to 300 emails per day on Free, after account approval. | `EMAIL_HOST=smtp-relay.brevo.com`, `EMAIL_PORT=2525`; use the account's SMTP credentials. |
| Resend | 3,000 emails per month, with a 100-per-day limit on Free. | `EMAIL_HOST=smtp.resend.com`, `EMAIL_PORT=2587`, `EMAIL_USER=resend`, and the Resend API key as `EMAIL_PASS`. |

Sources: [Brevo pricing](https://www.brevo.com/pricing/), [Brevo SMTP port guidance](https://help.brevo.com/hc/en-us/articles/10905415650322-Which-SMTP-port-should-I-use-Port-587-465-or-2525), [Brevo domain authentication](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC), [Resend pricing](https://resend.com/pricing), [Resend SMTP](https://resend.com/docs/send-with-smtp), and [Resend domain verification](https://resend.com/docs/add-a-domain).

Render's documented SMTP restriction is in [Render free services](https://render.com/docs/free). The alternative ports are supported by the providers but have not been tested from a Render Free instance.

## Environment variables by platform

| Platform | Variable | Value or purpose |
| --- | --- | --- |
| Vercel | `API_ORIGIN` | HTTPS origin of the Render API, with no trailing path; available in the environment used for deployment. |
| Render | `MONGO_URI` | URI for the dedicated demo Atlas database only. |
| Render | `JWT_SECRET` | Long, randomly generated signing secret. |
| Render | `NODE_ENV` | `production`. |
| Render | `CRON_SECRET` | Random shared secret; use the same value as the GitHub Actions secret. |
| Render | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Production image storage credentials. |
| Render | `FRONTEND_URL` | Vercel web origin. |
| Render | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Credentials for initial platform administrator seeding. |
| Render | `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | Optional SMTP settings; configure only after verifying a sending domain. |
| Render | `PORT` | Provided by Render; do not hard-code it. |
| GitHub Actions variable | `API_URL` | HTTPS origin of the Render API, no trailing slash. Used by keep-alive and scheduled jobs. |
| GitHub Actions variable | `DEMO_DB_HOST` | Exact Atlas hostname from the demo URI, without scheme or path. |
| GitHub Actions secret | `CRON_SECRET` | Same secret configured on Render. |
| GitHub Actions secret | `DEMO_MONGO_URI` | URI for the dedicated demo database on the exact host in `DEMO_DB_HOST`. |
| GitHub Actions workflow environment | `DEMO_SEED_ALLOWED` | Set to `true` only by the demo-reset workflow. |

Do not set `VITE_API_URL` for the deployed web app; it must use relative `/api` requests so the Vercel proxy keeps cookies same-origin.

## Manual setup checklist

1. Create a new MongoDB Atlas free cluster used only for the public demo. Create a restricted runtime database user and a separate reset user with only the privileges needed to drop and reseed that demo database. Set the Render service's region, then add the current outbound CIDR ranges for that region from Render's service dashboard to the Atlas IP access list. The reset workflow also needs a GitHub-hosted runner network path; GitHub documents dynamic runner addresses and does not recommend IP allowlisting without regular monitoring. Do not use `0.0.0.0/0`; Atlas warns that this permits access from anywhere. Do not enable weekly resets until a safe runner allowlist strategy is in place.
2. Create a Render Web Service from this repository, with the repository root as the root directory, build command `npm ci`, and start command `npm start --workspace=backend`.
3. Add the Render variables and secrets from the table. Use the dedicated demo Atlas URI. Set `NODE_ENV=production`, `FRONTEND_URL` to the final Vercel origin, and `CRON_SECRET` to a generated random value.
4. Create a Cloudinary account and set all three Cloudinary variables on Render. Production startup intentionally fails if any are missing.
5. If email is needed, verify a domain with Brevo or Resend, configure the SMTP values, then test a real message. Do not assume Render Free can connect to ports 2525 or 2587 until tested.
6. Create a Vercel project with the repository root as the project root. Use the configured `npm ci` install, `npm run build` build, and `apps/web/dist` output. Set `API_ORIGIN` to the Render API origin for the deployment environment.
7. Set Render's `FRONTEND_URL` to the final Vercel web origin. Check that the Vercel project and API use HTTPS.
8. In repository Settings > Secrets and variables > Actions, add `API_URL` and `DEMO_DB_HOST` as variables and `CRON_SECRET` and `DEMO_MONGO_URI` as secrets. Use the exact API and Atlas origins; never paste secret values into issues or logs.
9. After these workflow files are on the default branch, use `workflow_dispatch` to run the demo reset and one job. Confirm the demo login flow and health endpoint, then configure the UptimeRobot monitor.
10. Every month, confirm `keepalive`, `jobs`, and `demo-reset` are enabled and remain on the default branch. This is especially important for public repositories because GitHub may disable schedules after 60 inactive days.

The demo contains dummy data and resets weekly on Monday at 03:41 UTC. Never enter real or sensitive information.
