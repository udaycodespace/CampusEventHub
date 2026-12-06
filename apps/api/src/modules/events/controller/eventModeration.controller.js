import { Registration } from "../../registrations/model/Registration.js";
import { Event } from "../model/Event.js";
import { promoteNextWaitlistedRegistration } from "../../registrations/controller/registration.controller.js";
import AppError from "../../../common/utils/appError.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import sendEmail, { EmailTemplates } from "../../../common/utils/emailService.js";
import { logAdminAction } from "../../../common/utils/logger.js";
import { notifyUser } from "../../../common/utils/notificationService.js";

export const approveEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const event = await Event.findById(id).populate("createdBy", "firstName lastName email");

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  if (event.hasPendingUpdate) {
                                       
    const updatedFields = event.pendingUpdate;
    const oldMaxParticipants = event.maxParticipants;
    const newMaxParticipants = updatedFields.maxParticipants;

                        
    for (const key in updatedFields) {
      if (event[key] !== undefined) {
        event[key] = updatedFields[key];
      }
    }

    event.hasPendingUpdate = false;
    event.pendingUpdate = null;
    event.pauseReason = null;
    event.status = "approved";
    event.lastApprovedData = event.toObject();
    await event.save();

                                                                        
    if (newMaxParticipants > oldMaxParticipants) {
      const waitlistedCount = await Registration.countDocuments({ event: id, status: "waitlisted" });
      if (waitlistedCount > 0) {
                                               
        const newSpots = newMaxParticipants - oldMaxParticipants;
                                        
        for (let i = 0; i < newSpots; i++) {
          await promoteNextWaitlistedRegistration(event._id);
        }
      }
    }

                   
    await notifyUser({
      recipientId: event.createdBy._id,
      type: "REGISTRATION_STATUS",
      title: "Update Approved",
      message: `Your update for "${event.title}" has been approved.`,
      link: "/manage-events"
    });

    return res.status(200).json({
      success: true,
      message: "Event update approved and applied.",
      data: { event }
    });
  }

                           
  event.isApproved = true;
  event.isVisible = true;
  event.isActive = true;
  event.status = "approved";
  event.lastApprovedData = event.toObject();
  await event.save();

               
  await logAdminAction({
    action: "EVENT_APPROVE",
    performedBy: req.userId,
    targetId: event._id,
    targetType: "Event",
    details: { title: event.title },
    ipAddress: req.ip,
  });

                          
  await notifyUser({
    recipientId: event.createdBy._id,
    type: "EVENT_APPROVE",
    title: "Event Approved",
    message: `Your event "${event.title}" has been approved and is now live!`,
    link: `/manage-events`,
  });

                             
  try {
    const tpl = EmailTemplates.eventApproved(event.createdBy.firstName, event.title);
    sendEmail({ email: event.createdBy.email, ...tpl }).catch(err => console.error(err));
  } catch (err) {
    console.error("Event approval email setup failed:", err);
  }

  res.status(200).json({
    success: true,
    message: "Event approved and live",
    data: { event },
  });
});

export const rejectEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  const event = await Event.findById(id).populate("createdBy", "firstName lastName email");

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  if (event.hasPendingUpdate) {
                                 
    event.hasPendingUpdate = false;
    event.pendingUpdate = null;
    event.pauseReason = null;
    event.status = "approved";                                    
    await event.save();

                     
    await notifyUser({
      recipientId: event.createdBy._id,
      type: "EVENT_UPDATE",
      title: "Update Rejected",
      message: `Your update for "${event.title}" was rejected. Reason: ${reason || "Does not meet requirements."}`,
      link: "/manage-events"
    });

    try {
      const message = `Hello ${event.createdBy.firstName}, unfortunately your requested update for "${event.title}" was rejected by the administrator.\n\nReason: ${reason || "Not specified."}`;
      await sendEmail({
        email: event.createdBy.email,
        subject: "Event Update Rejected",
        message,
        html: `<h1>Update Rejected</h1><p>Hi ${event.createdBy.firstName},</p><p>Your update for event <strong>"${event.title}"</strong> was rejected.</p><p><strong>Reason:</strong> ${reason || "Not specified."}</p>`
      });
    } catch (e) { console.error("Rejection email failed", e); }

    return res.status(200).json({
      success: true,
      message: "Event update rejected. Live version preserved."
    });
  }

                            
                                                          
  await Event.findByIdAndDelete(id);

               
  await logAdminAction({
    action: "EVENT_REJECT",
    performedBy: req.userId,
    targetId: event._id,
    targetType: "Event",
    details: { title: event.title, reason },
    ipAddress: req.ip,
  });

                                        
  await notifyUser({
    recipientId: event.createdBy._id,
    type: "EVENT_REJECT",
    title: "Event Rejected",
    message: `Your event "${event.title}" was rejected. Reason: ${reason || "Documentation requirements not met."}`,
    link: "/manage-events"
  });

  try {
    const tpl = EmailTemplates.eventRejected(event.createdBy.firstName, event.title, reason || "Documentation requirements not met.");
    sendEmail({ email: event.createdBy.email, ...tpl }).catch(err => console.error(err));
  } catch (err) {
    console.error("Event rejection email setup failed:", err);
  }

  res.status(200).json({
    success: true,
    message: "Event rejected and removed",
  });
});

export const getPendingEvents = catchAsync(async (req, res, next) => {
  const events = await Event.find({ isApproved: false, isActive: true })
    .populate("college", "name code")
    .populate("createdBy", "firstName lastName email");

  res.status(200).json({
    success: true,
    results: events.length,
    data: {
      events,
    },
  });
});
