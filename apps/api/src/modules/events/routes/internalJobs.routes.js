import express from "express";
import requireCronSecret from "../../../common/middleware/requireCronSecret.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import {
  cleanupExpiredWaitlistConfirmations,
  processNoShows,
  sendEventReminders,
} from "../jobs/eventJobs.js";

const router = express.Router();

const runJob = (name, job) =>
  catchAsync(async (_req, res) => {
    await job();
    res.status(200).json({ status: "completed", job: name });
  });

router.post(
  "/waitlist-cleanup",
  requireCronSecret,
  runJob("waitlist-cleanup", cleanupExpiredWaitlistConfirmations)
);
router.post("/reminders", requireCronSecret, runJob("reminders", sendEventReminders));
router.post("/no-show", requireCronSecret, runJob("no-show", processNoShows));

export default router;
