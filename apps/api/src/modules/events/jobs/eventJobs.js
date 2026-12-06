import cron from "node-cron";
import { Event } from "../model/Event.js";
import { Registration } from "../../registrations/model/Registration.js";
import sendEmail, { EmailTemplates } from "../../../common/utils/emailService.js";
import { notifyUser } from "../../../common/utils/notificationService.js";
import { promoteNextWaitlistedRegistration } from "../../registrations/controller/registration.controller.js";

const logJob = (level, message, meta = {}) => {
  const payload = {
    timestamp: new Date().toISOString(),
    module: "eventJobs",
    level,
    message,
    ...meta,
  };
  const writer = level === "error" ? console.error : console.info;
  writer(JSON.stringify(payload));
};

export const cleanupExpiredWaitlistConfirmations = async () => {
  const now = new Date();
  const expired = await Registration.find({
    status: "waitlisted",
    confirmationDeadline: { $lt: now },
  });

  for (const reg of expired) {
    const eventId = reg.event;
    const deletedRegistration = await Registration.findOneAndDelete({
      _id: reg._id,
      status: "waitlisted",
      confirmationDeadline: { $lt: now },
    });
    if (!deletedRegistration) continue;

    await promoteNextWaitlistedRegistration(eventId);
    logJob("info", "Expired waitlist confirmation cleaned", {
      userId: String(reg.user),
      eventId: String(eventId),
      registrationId: String(reg._id),
    });
  }
};

export const sendEventReminders = async () => {
  const now = new Date();
  const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const next1h = new Date(now.getTime() + 1 * 60 * 60 * 1000);

  const sendReminders = async (field, until, timeLabel, failureMessage, notificationMessage) => {
    const candidates = await Event.find({
      startDate: { $lte: until, $gt: now },
      [field]: { $ne: true },
      status: "approved",
    }).select("_id");

    for (const candidate of candidates) {
      const event = await Event.findOneAndUpdate(
        {
          _id: candidate._id,
          startDate: { $lte: until, $gt: now },
          [field]: { $ne: true },
          status: "approved",
        },
        { $set: { [field]: true } },
        { returnDocument: "after" }
      );
      if (!event) continue;

      const registrations = await Registration.find({ event: event._id, status: "approved" })
        .populate("user", "email firstName");

      for (const reg of registrations) {
        if (!reg.user) continue;
        const tpl = EmailTemplates.eventReminder(
          reg.user.firstName,
          event.title,
          timeLabel,
          event.startDate,
          event.location
        );
        await sendEmail({ email: reg.user.email, ...tpl }).catch((error) =>
          logJob("error", failureMessage, {
            eventId: String(event._id),
            userId: String(reg.user?._id),
            email: reg.user?.email,
            error: error.message,
          })
        );

        await notifyUser({
          recipientId: reg.user._id,
          type: "EVENT_REMINDER",
          title: "Event Reminder",
          message: notificationMessage(event),
          link: `/event/${event._id}`,
        });
      }
    }
  };

  await sendReminders(
    "reminderSent24h",
    next24h,
    "24 hours",
    "Failed to send 24h reminder email",
    (event) => `"${event.title}" starts in 24 hours!`
  );
  await sendReminders(
    "reminderSent1h",
    next1h,
    "1 hour",
    "Failed to send 1h reminder email",
    (event) => `"${event.title}" starts in 1 hour! Get ready!`
  );
};

export const processNoShows = async () => {
  const now = new Date();
  const unprocessed = {
    $or: [{ noShowProcessed: false }, { noShowProcessed: { $exists: false } }],
  };
  const endedEvents = await Event.find({
    endDate: { $lt: now },
    ...unprocessed,
    status: "approved",
  });

  for (const event of endedEvents) {
    const result = await Registration.updateMany(
      { event: event._id, status: "approved" },
      { $set: { status: "no_show" } }
    );

    const markedEvent = await Event.updateOne(
      {
        _id: event._id,
        ...unprocessed,
        status: "approved",
      },
      { $set: { noShowProcessed: true } }
    );
    if (markedEvent.modifiedCount === 0) continue;

    logJob("info", "No-show processing completed", {
      eventId: String(event._id),
      eventTitle: event.title,
      modifiedCount: result.modifiedCount,
    });
  }
};

export const initJobs = () => {
  if (process.env.NODE_ENV !== "development") return;

  cron.schedule("*/30 * * * *", () => {
    logJob("info", "Running waitlist cleanup schedule");
    cleanupExpiredWaitlistConfirmations();
  });

  cron.schedule("0 * * * *", () => {
    logJob("info", "Running event reminder schedule");
    sendEventReminders();
  });

  cron.schedule("0 1 * * *", () => {
    logJob("info", "Running no-show schedule");
    processNoShows();
  });

  logJob("info", "Event cron jobs initialized");
};
