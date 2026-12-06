import { Registration } from "../model/Registration.js";
import { Event } from "../../events/model/Event.js";
import { User } from "../../auth/model/User.js";
import AppError from "../../../common/utils/appError.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import sendEmail, { EmailTemplates } from "../../../common/utils/emailService.js";
import { notifyUser } from "../../../common/utils/notificationService.js";
import { resequenceWaitlist, promoteNextWaitlistedRegistration, decrementParticipantsSafe } from "../service/registration.service.js";

export const registerForEvent = catchAsync(async (req, res, next) => {
  const eventId = req.params.eventId || req.body.event_id;
  const { notes, customRequirements, customResponses } = req.body || {};

  if (!eventId) {
    return next(new AppError("eventId is required", 400));
  }

  if (req.userRole !== "student") {
    return next(new AppError("Only students can register for events", 403));
  }

  const event = await Event.findById(eventId).select(
    "_id title college audience status isActive registrationDeadline maxParticipants currentParticipants startDate"
  );

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  if (!event.isActive || event.status === "cancelled") {
    return next(new AppError("Registration is not available for this event", 400));
  }

  if (event.maxParticipants === 0) {
    return next(new AppError("Registration is disabled for this event", 400));
  }

  const now = new Date();
  if (event.registrationDeadline && now > event.registrationDeadline) {
    return next(new AppError("Registration deadline has passed", 400));
  }

  if (event.startDate && now >= new Date(event.startDate)) {
    return next(new AppError("This event has already started", 400));
  }

  const existingRegistration = await Registration.findOne({
    event: eventId,
    user: req.userId,
    status: { $in: ["approved", "waitlisted", "attended", "no_show"] },
  });
  if (existingRegistration) {
    return next(new AppError("You already have an active registration for this event", 400));
  }

  const customPayload = customResponses || customRequirements || {};

  if (event.maxParticipants !== null && event.maxParticipants !== undefined && event.currentParticipants >= event.maxParticipants) {
    const waitlistPosition = await Registration.countDocuments({ event: eventId, status: "waitlisted" }) + 1;
    const registration = await Registration.create({
      event: event._id,
      user: req.userId,
      college: req.user.college,
      status: "waitlisted",
      waitlistPosition,
      notes: notes || null,
      customRequirements: customPayload,
    });

    await registration.populate([
      { path: "event", select: "title description category startDate endDate location customCategory" },
      { path: "user", select: "username email firstName lastName" },
    ]);

    await notifyUser({
      recipientId: req.userId,
      type: "REGISTRATION_STATUS",
      title: "Added to Waitlist",
      message: `"${event.title}" is full. You have been added to the waitlist at position ${waitlistPosition}.`,
      link: "/student/dashboard",
    });

    try {
      const tpl = EmailTemplates.waitlistAdded(req.user.firstName, event.title, waitlistPosition);
      await sendEmail({ email: req.user.email, ...tpl });
    } catch (err) {
      console.error("Waitlist email failed:", err.message);
    }

    return res.status(201).json({
      success: true,
      message: `Event is full. You have been added to the waitlist at position ${waitlistPosition}.`,
      data: { registration, waitlistPosition },
    });
  }

  const capacityFilter =
    event.maxParticipants !== null && event.maxParticipants !== undefined
      ? { currentParticipants: { $lt: event.maxParticipants } }
      : {};

  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: event._id,
      isActive: true,
      status: { $ne: "cancelled" },
      ...(event.registrationDeadline ? { registrationDeadline: { $gte: now } } : {}),
      ...capacityFilter,
    },
    { $inc: { currentParticipants: 1 } },
    { new: true }
  );

  if (!updatedEvent) {
    return next(new AppError("Event reached capacity or registration is closed", 400));
  }

  let registration;
  try {
    registration = await Registration.create({
      event: updatedEvent._id,
      user: req.userId,
      college: req.user.college,
      status: "approved",
      approvalDate: new Date(),
      notes: notes || null,
      customRequirements: customPayload,
    });
  } catch (err) {
    await Event.findByIdAndUpdate(updatedEvent._id, { $inc: { currentParticipants: -1 } });
    if (err.code === 11000) {
      return next(new AppError("You have already registered for this event", 400));
    }
    throw err;
  }

  await User.findByIdAndUpdate(req.userId, { $addToSet: { registeredEvents: updatedEvent._id } });

  await registration.populate([
    {
      path: "event",
      select: "title description category customCategory startDate endDate location",
    },
    {
      path: "user",
      select: "username email firstName lastName",
    },
  ]);

                                              
  await notifyUser({
    recipientId: req.userId,
    type: "REGISTRATION_STATUS",
    title: registration.status === "waitlisted" ? "Added to Waitlist" : "Registration Confirmed",
    message: registration.status === "waitlisted"
      ? `The event "${registration.event.title}" is full. You've been added to the waitlist.`
      : `You're confirmed for "${registration.event.title}".`,
    link: "/student/dashboard",
  });

  try {
    let tpl;
    if (registration.status === "waitlisted") {
      const position = await Registration.countDocuments({ event: registration.event._id, status: "waitlisted", createdAt: { $lte: registration.createdAt } });
      tpl = EmailTemplates.waitlistAdded(registration.user.firstName, registration.event.title, position);
    } else {
      tpl = EmailTemplates.registrationApproved(
        registration.user.firstName,
        registration.event.title,
        registration.event.startDate
      );
    }
    await sendEmail({ email: registration.user.email, ...tpl });
  } catch (e) {
    console.error("Registration receipt email failed:", e.message);
  }

  res.status(201).json({
    success: true,
    message: registration.status === "waitlisted"
      ? `Event is full. You have been added to the waitlist.`
      : "Registration confirmed successfully",
    data: { registration },
  });
});

export const getMyRegistrations = catchAsync(async (req, res, next) => {
  const registrations = await Registration.find({ user: req.userId })
    .populate({
      path: "event",
      select: "title category startDate endDate location status college bannerImage",
      populate: { path: "college", select: "name code" },
    })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    results: registrations.length,
    data: { registrations },
  });
});

export const cancelRegistration = catchAsync(async (req, res, next) => {
  const { id } = req.params;

                                            
  const registration = await Registration.findById(req.params.id)
    .populate('event');

  if (!registration) {
    return res.status(404).json({
      success: false,
      message: 'Registration not found'
    });
  }

                                               
  if (Date.now() >= new Date(registration.event.startDate).getTime()) {
    return res.status(400).json({
      success: false,
      message: 'You cannot unregister after the event has started.'
    });
  }

  const isWaitlisted = registration.status === "waitlisted";
  const startMs = new Date(registration.event.startDate).getTime();
  const cutoffMs = startMs - (24 * 60 * 60 * 1000);

  if (!isWaitlisted && Date.now() > cutoffMs) {
    return res.status(400).json({
      success: false,
      message: 'Cancellation is allowed only until 24 hours before the event starts.'
    });
  }

                                                    
  if (['attended', 'no_show'].includes(registration.status)) {
    return res.status(400).json({
      success: false,
      message: 'Cannot cancel after attendance has been marked.'
    });
  }

  const wasWaitlisted = registration.status === "waitlisted";

  await Registration.findByIdAndDelete(id);

  if (wasWaitlisted) {
    await resequenceWaitlist(registration.event._id);
  } else {
                                                                 
    await decrementParticipantsSafe(registration.event._id, 1);
    await promoteNextWaitlistedRegistration(registration.event._id);
  }

                                         
  await User.findByIdAndUpdate(req.userId, { $pull: { registeredEvents: registration.event._id } });

  res.status(200).json({
    success: true,
    message: "Registration cancelled successfully.",
  });
});
