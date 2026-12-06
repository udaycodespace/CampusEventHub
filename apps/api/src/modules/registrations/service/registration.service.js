import { Registration } from "../model/Registration.js";
import { Event } from "../../events/model/Event.js";
import sendEmail from "../../../common/utils/emailService.js";
import { notifyUser } from "../../../common/utils/notificationService.js";

export const resequenceWaitlist = async (eventId) => {
  const waitlisted = await Registration.find({ event: eventId, status: "waitlisted" })
    .sort({ waitlistPosition: 1, createdAt: 1 });

  await Promise.all(waitlisted.map((registration, index) => {
    registration.waitlistPosition = index + 1;
    return registration.save();
  }));
};

export const promoteNextWaitlistedRegistration = async (eventId) => {
  const nextRegistration = await Registration.findOne({ event: eventId, status: "waitlisted" })
    .sort({ createdAt: 1 })
    .populate("user", "firstName email")
    .populate("event", "title");

  if (!nextRegistration) {
    return null;
  }

                                                              
  nextRegistration.status = "approved";
  nextRegistration.waitlistPosition = null;
  nextRegistration.confirmationDeadline = null;
  nextRegistration.approvalDate = new Date();
  await nextRegistration.save();

  await Event.findByIdAndUpdate(eventId, { $inc: { currentParticipants: 1 } });
  await resequenceWaitlist(eventId);

  await notifyUser({
    recipientId: nextRegistration.user._id,
    type: "REGISTRATION_STATUS",
    title: "You Are Now Confirmed",
    message: `A seat opened up for "${nextRegistration.event.title}" and you were automatically moved from waitlist to confirmed.`,
    link: `/event/${eventId}`,
  });

  try {
    await sendEmail({
      email: nextRegistration.user.email,
      subject: `You are confirmed for ${nextRegistration.event.title}`,
      message: `Hi ${nextRegistration.user.firstName},\n\nA spot opened for "${nextRegistration.event.title}" and your registration has been automatically confirmed.`,
      html: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica, sans-serif; background: #f5f5f5; padding: 16px;">
        <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #d1d5db;">
          <div style="padding: 16px 18px; border-bottom: 1px solid #e5e7eb;">
            <p style="margin: 0; font-size: 13px; color: #111827; font-weight: 600;">CampusEventHub</p>
          </div>
          <div style="padding: 18px; color: #374151; font-size: 14px; line-height: 1.5;">
            <p style="margin: 0 0 10px;">Hi <strong>${nextRegistration.user.firstName}</strong>,</p>
            <p style="margin: 0 0 10px;">A seat opened up and your registration for <strong>${nextRegistration.event.title}</strong> is now confirmed.</p>
            <p style="margin: 0 0 14px;">Check event details in your dashboard.</p>
            <a href="${process.env.FRONTEND_URL}/event/${eventId}" style="display: inline-block; padding: 8px 14px; background: #111827; color: #ffffff; text-decoration: none; border-radius: 6px; border: 1px solid #111827; font-size: 13px; font-weight: 600;">View event</a>
          </div>
        </div>
      </div>`
    });
  } catch (err) {
    console.error("Waitlist promotion email failed:", err.message);
  }

  return nextRegistration;
};

export const decrementParticipantsSafe = async (eventId, amount = 1) => {
  const event = await Event.findById(eventId);
  if (!event) return;
  event.currentParticipants = Math.max(0, (event.currentParticipants || 0) - amount);
  await event.save();
};
