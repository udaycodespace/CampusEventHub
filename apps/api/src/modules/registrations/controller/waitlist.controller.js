import { Registration } from "../model/Registration.js";
import { Event } from "../../events/model/Event.js";
import AppError from "../../../common/utils/appError.js";
import catchAsync from "../../../common/utils/catchAsync.js";

export const confirmWaitlist = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const registration = await Registration.findById(id).populate("event", "title currentParticipants maxParticipants");
  if (!registration) return next(new AppError("Registration not found", 404));

  if (registration.user.toString() !== req.userId.toString()) {
    return next(new AppError("Unauthorized", 403));
  }

  if (registration.status !== "waitlisted") {
    return next(new AppError("This registration is not on the waitlist.", 400));
  }

  return next(new AppError("Waitlist confirmations are automatic. You will be notified when promoted.", 400));
});

export const getWaitlistByEvent = catchAsync(async (req, res, next) => {
  const { eventId } = req.params;
  const event = await Event.findById(eventId);

  if (!event) return next(new AppError("Event not found", 404));
  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Unauthorized.", 403));
  }

  const waitlist = await Registration.find({ event: eventId, status: "waitlisted" })
    .populate("user", "firstName lastName email officialId college")
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    results: waitlist.length,
    data: { waitlist }
  });
});
