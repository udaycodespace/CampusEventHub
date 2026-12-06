import cron from "node-cron";
import { Event } from "../models/Event.js";
import { Registration } from "../models/Registration.js";
import sendEmail, { EmailTemplates } from "../utils/emailService.js";
import { notifyUser } from "../utils/notificationService.js";
import { promoteNextWaitlistedRegistration } from "../controllers/registrationController.js";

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
    confirmationDeadline: { $lt: now }
  });

  for (const reg of expired) {
    const eventId = reg.event;
                                      
    await Registration.findByIdAndDelete(reg._id);
                              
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

                     
  const events24h = await Event.find({
    startDate: { $lte: next24h, $gt: now },
    reminderSent24h: false,
    status: "approved"
  });

  for (const event of events24h) {
    const registrations = await Registration.find({ event: event._id, status: "approved" }).populate("user", "email firstName");
    
    for (const reg of registrations) {
      if (!reg.user) continue;
      const tpl = EmailTemplates.eventReminder(reg.user.firstName, event.title, "24 hours", event.startDate, event.location);
      await sendEmail({ email: reg.user.email, ...tpl }).catch((error) =>
        logJob("error", "Failed to send 24h reminder email", {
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
        message: `"${event.title}" starts in 24 hours!`,
        link: `/event/${event._id}`
      });
    }
    
    event.reminderSent24h = true;
    await event.save();
  }

                    
  const events1h = await Event.find({
    startDate: { $lte: next1h, $gt: now },
    reminderSent1h: false,
    status: "approved"
  });

  for (const event of events1h) {
    const registrations = await Registration.find({ event: event._id, status: "approved" }).populate("user", "email firstName");
    
    for (const reg of registrations) {
      if (!reg.user) continue;
      const tpl = EmailTemplates.eventReminder(reg.user.firstName, event.title, "1 hour", event.startDate, event.location);
      await sendEmail({ email: reg.user.email, ...tpl }).catch((error) =>
        logJob("error", "Failed to send 1h reminder email", {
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
        message: `"${event.title}" starts in 1 hour! Get ready!`,
        link: `/event/${event._id}`
      });
    }
    
    event.reminderSent1h = true;
    await event.save();
  }
};

   
                          
                                              
                                                                                                   
   
export const processNoShows = async () => {
  const now = new Date();
  
                                                                          
  const endedEvents = await Event.find({
    endDate: { $lt: now },
    noShowProcessed: false,
    status: "approved"
  });

  for (const event of endedEvents) {
                                                                            
    const result = await Registration.updateMany(
      { event: event._id, status: "approved" },
      { $set: { status: "no_show" } }
    );
    
    event.noShowProcessed = true;
    await event.save();
    
    logJob("info", "No-show processing completed", {
      eventId: String(event._id),
      eventTitle: event.title,
      modifiedCount: result.modifiedCount,
    });
  }
};

                       
export const initJobs = () => {
                                     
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
