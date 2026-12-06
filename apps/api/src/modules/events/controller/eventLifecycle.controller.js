import { Registration } from "../../registrations/model/Registration.js";
import { Event } from "../model/Event.js";
import AppError from "../../../common/utils/appError.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import sendEmail from "../../../common/utils/emailService.js";
import { logAdminAction } from "../../../common/utils/logger.js";
import { notifyUser } from "../../../common/utils/notificationService.js";

export const cancelEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  const event = await Event.findById(id);
  if (!event) return next(new AppError("Event not found", 404));

                     
  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied. You can only cancel your own events.", 403));
  }

  if (event.status === "cancelled") {
    return next(new AppError("Event is already cancelled.", 400));
  }

                  
  event.status = "cancelled";
  event.isActive = false;                                                     
  await event.save();

                                                    
  const registrations = await Registration.find({ event: id }).populate("user", "email firstName");

               
  await logAdminAction({
    action: "EVENT_UPDATE",
    performedBy: req.userId,
    targetId: event._id,
    targetType: "Event",
    details: { title: event.title, change: "CANCELLED", reason },
    ipAddress: req.ip,
  });

                      
  registrations.forEach(async (reg) => {
             
    await notifyUser({
      recipientId: reg.user._id,
      type: "EVENT_UPDATE",
      title: "Event Cancelled",
      message: `The event "${event.title}" has been cancelled. Reason: ${reason || 'Not specified'}.`,
      link: "/student/dashboard",
    });

            
    try {
      await sendEmail({
        email: reg.user.email,
        subject: `[Cancelled] ${event.title}`,
        message: `Hi ${reg.user.firstName}, unfortunately the event "${event.title}" has been cancelled.`,
        html: `<div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #ef4444;">Event Cancelled</h2>
          <p>Hi <strong>${reg.user.firstName}</strong>,</p>
          <p>We regret to inform you that the event <strong>"${event.title}"</strong> has been cancelled by the organizer.</p>
          ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
          <p>Check the student dashboard for other upcoming events.</p>
        </div>`
      });
    } catch (e) {
      console.error(`Failed to send cancellation email to ${reg.user.email}`);
    }
  });

  res.status(200).json({
    success: true,
    message: "Event cancelled successfully and registrants notified.",
  });
});

export const pauseEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const event = await Event.findById(id);
  if (!event) return next(new AppError("Event not found", 404));

  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied. You can only pause your own events.", 403));
  }

  if (event.status === "paused") {
    return next(new AppError("Event is already paused.", 400));
  }

  event.status = "paused";
  event.isActive = false;
  await event.save();

  await logAdminAction({
    action: "EVENT_UPDATE",
    performedBy: req.userId,
    targetId: event._id,
    targetType: "Event",
    details: { change: "PAUSED" },
    ipAddress: req.ip,
  });

  res.status(200).json({ success: true, message: "Event paused.", data: { event } });
});

export const resumeEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const event = await Event.findById(id);
  if (!event) return next(new AppError("Event not found", 404));

  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied. You can only resume your own events.", 403));
  }

  if (event.status !== "paused") {
    return next(new AppError("Event is not paused.", 400));
  }

                                                                       
  event.status = "approved";

  event.isActive = true;
  await event.save();

  await logAdminAction({
    action: "EVENT_UPDATE",
    performedBy: req.userId,
    targetId: event._id,
    targetType: "Event",
    details: { change: "RESUMED" },
    ipAddress: req.ip,
  });

  res.status(200).json({ success: true, message: "Event resumed.", data: { event } });
});
