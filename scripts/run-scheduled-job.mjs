const jobsBySchedule = new Map([
  ["13,43 * * * *", "waitlist-cleanup"],
  ["17 * * * *", "reminders"],
  ["30 19 * * *", "no-show"],
]);
const allowedJobs = new Set(["waitlist-cleanup", "reminders", "no-show"]);

const run = async () => {
  const scheduledCron = process.env.SCHEDULED_CRON || "";
  const dispatchedJob = process.env.DISPATCHED_JOB || "";
  const job = scheduledCron ? jobsBySchedule.get(scheduledCron) : dispatchedJob;
  const apiUrl = process.env.API_URL || "";
  const secret = process.env.CRON_SECRET || "";

  if (!job || !allowedJobs.has(job)) {
    throw new Error("Scheduled job name is missing or invalid.");
  }
  if (!apiUrl || !secret) {
    throw new Error("API_URL and CRON_SECRET are required.");
  }

  const apiOrigin = new URL(apiUrl);
  const isLocalHttp =
    apiOrigin.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(apiOrigin.hostname);
  if (
    (apiOrigin.protocol !== "https:" && !isLocalHttp) ||
    apiOrigin.username ||
    apiOrigin.password ||
    apiOrigin.search ||
    apiOrigin.hash ||
    apiOrigin.pathname !== "/"
  ) {
    throw new Error("API_URL must be an HTTPS origin without credentials or a path.");
  }

  const response = await fetch(new URL(`/api/internal/jobs/${job}`, apiOrigin), {
    method: "POST",
    headers: { "x-cron-secret": secret },
    signal: AbortSignal.timeout(90000),
  });
  if (!response.ok) {
    throw new Error(`Scheduled job request failed with HTTP ${response.status}.`);
  }

  console.log(`Completed scheduled job: ${job}`);
};

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
