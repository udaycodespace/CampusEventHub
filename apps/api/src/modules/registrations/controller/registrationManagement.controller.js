import { Registration } from "../model/Registration.js";
import { Event } from "../../events/model/Event.js";
import AppError from "../../../common/utils/appError.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import { logAdminAction } from "../../../common/utils/logger.js";
import sendEmail, { EmailTemplates } from "../../../common/utils/emailService.js";
import { notifyUser } from "../../../common/utils/notificationService.js";
import { resequenceWaitlist, promoteNextWaitlistedRegistration, decrementParticipantsSafe } from "../service/registration.service.js";

export const getEventRegistrations = catchAsync(async (req, res, next) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) return next(new AppError("Event not found", 404));

                     
  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied. You can only view registrations for your own events.", 403));
  }

  const registrations = await Registration.find({ event: eventId })
    .populate("user", "firstName lastName email college username")
    .populate("college", "name code")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    results: registrations.length,
    data: { registrations },
  });
});

export const approveRegistration = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const registration = await Registration.findById(id)
    .populate("user", "firstName lastName email")
    .populate("event", "title createdBy");

  if (!registration) return next(new AppError("Registration not found", 404));

                     
  const event = await Event.findById(registration.event._id);
  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied.", 403));
  }

  if (registration.status !== "pending") {
    return next(new AppError("Only legacy pending registrations can be approved.", 400));
  }

  if (event.endDate && new Date() > new Date(event.endDate)) {
    return next(new AppError("Cannot approve registrations after the event has ended.", 400));
  }

  registration.status = "approved";
  registration.approvalDate = new Date();
  registration.approvedBy = req.userId;
  await registration.save();

               
  await logAdminAction({
    action: "REGISTRATION_APPROVE",
    performedBy: req.userId,
    targetId: registration._id,
    targetType: "Registration",
    details: { eventTitle: registration.event.title, student: registration.user.email },
    ipAddress: req.ip,
  });

                                              
  await notifyUser({
    recipientId: registration.user._id,
    type: "REGISTRATION_STATUS",
    title: "Registration Approved",
    message: `Your registration for "${registration.event.title}" has been approved. See you there!`,
    link: "/student/dashboard",
  });
  try {
    const approvedEvent = await Event.findById(registration.event._id).select("startDate");
    const tpl = EmailTemplates.registrationApproved(
      registration.user.firstName,
      registration.event.title,
      approvedEvent?.startDate
    );
    await sendEmail({ email: registration.user.email, ...tpl });
  } catch (e) {
    console.error("Approval email failed:", e.message);
  }

  res.status(200).json({
    success: true,
    message: "Registration approved",
    data: { registration },
  });
});

export const rejectRegistration = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  const registration = await Registration.findById(id)
    .populate("user", "firstName lastName email")
    .populate("event", "title createdBy");

  if (!registration) return next(new AppError("Registration not found", 404));

  const event = await Event.findById(registration.event._id);
  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied.", 403));
  }

  if (registration.status !== "pending") {
    return next(new AppError("Only legacy pending registrations can be rejected. Students manage their own registrations now.", 400));
  }

  const previousStatus = registration.status;
  registration.status = "rejected";
  registration.rejectionReason = reason || "No reason provided.";
  registration.rejectedAt = new Date();
  registration.rejectedBy = req.userId;
  await registration.save();

                                
  if (previousStatus !== "waitlisted") {
    await decrementParticipantsSafe(registration.event._id, 1);
    await promoteNextWaitlistedRegistration(registration.event._id);
  } else {
    await resequenceWaitlist(registration.event._id);
  }

        
  await logAdminAction({
    action: "REGISTRATION_REJECT",
    performedBy: req.userId,
    targetId: registration._id,
    targetType: "Registration",
    details: { eventTitle: registration.event.title, reason },
    ipAddress: req.ip,
  });

                                              
  await notifyUser({
    recipientId: registration.user._id,
    type: "REGISTRATION_STATUS",
    title: "Registration Update",
    message: `Your registration for "${registration.event.title}" was not approved.`,
    link: "/student/dashboard",
  });
  try {
    const tpl = EmailTemplates.registrationRejected(
      registration.user.firstName,
      registration.event.title,
      reason
    );
    await sendEmail({ email: registration.user.email, ...tpl });
  } catch (e) {
    console.error("Rejection email failed:", e.message);
  }

  res.status(200).json({
    success: true,
    message: "Registration rejected",
    data: { registration },
  });
});

export const markAttendance = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;                                                   

  if (!["attended", "no_show", "approved"].includes(status)) {
    return next(new AppError("Invalid attendance status.", 400));
  }

  const registration = await Registration.findById(id).populate("event", "createdBy title");
  if (!registration) return next(new AppError("Registration not found", 404));

                     
  if (req.userRole !== "admin" && registration.event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied.", 403));
  }

  if (!["approved", "attended", "no_show"].includes(registration.status)) {
    return next(new AppError("Attendance can only be marked for approved registrations.", 400));
  }

  registration.status = status;
  await registration.save();

  res.status(200).json({
    success: true,
    message: `Attendance marked as ${status}`,
    data: { registration },
  });
});

export const exportRegistrations = catchAsync(async (req, res, next) => {
  const { eventId } = req.params;
  const { format = "json" } = req.query;

  const event = await Event.findById(eventId);
  if (!event) return next(new AppError("Event not found", 404));

                     
  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied.", 403));
  }

  const registrations = await Registration.find({ event: eventId, status: { $ne: "rejected" } })
    .populate("user", "firstName lastName email phone officialId college")
    .populate("college", "name");

  const rows = registrations.map((reg) => ({
    registrationId: reg._id,
    firstName: reg.user?.firstName || "",
    lastName: reg.user?.lastName || "",
    email: reg.user?.email || "",
    phone: reg.user?.phone || "",
    officialId: reg.user?.officialId || "",
    college: reg.college?.name || reg.user?.college?.name || "",
    status: reg.status,
    registrationDate: reg.registrationDate,
  }));

  if (String(format).toLowerCase() !== "csv") {
    return res.status(200).json({
      success: true,
      data: {
        eventId,
        eventTitle: event.title,
        registrations: rows,
      },
    });
  }

                        
  let csv = "First Name,Last Name,Email,Phone,ID,College,Status,Registration Date\n";
  rows.forEach((row) => {
    csv += `"${row.firstName}","${row.lastName}","${row.email}","${row.phone}","${row.officialId}","${row.college}","${row.status}","${new Date(row.registrationDate).toISOString()}"\n`;
  });

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename=registrations-${event.title.replace(/\s+/g, "_")}.csv`);
  res.status(200).send(csv);
});

export const getRegistrationStats = catchAsync(async (req, res, next) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("Access denied. You can only view stats for your own events.", 403));
  }

  const stats = await Registration.getStats(eventId);

  res.status(200).json({
    success: true,
    data: {
      eventId,
      stats,
    },
  });
});

export const getAllRegistrations = catchAsync(async (req, res, next) => {
  const { status, event_id, user_id, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (event_id) filter.event = event_id;
  if (user_id) filter.user = user_id;

  const pageNum = Number(page) || 1;
  const limitNum = Number(limit) || 20;
  const skip = (pageNum - 1) * limitNum;

  const registrations = await Registration.find(filter)
    .populate([
      {
        path: "event",
        select: "title description category startDate endDate location",
        populate: {
          path: "college",
          select: "name code",
        },
      },
      {
        path: "user",
        select: "username email firstName lastName",
      },
      {
        path: "approvedBy",
        select: "username email",
      },
      {
        path: "rejectedBy",
        select: "username email",
      },
    ])
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const total = await Registration.countDocuments(filter);

  res.status(200).json({
    success: true,
    data: {
      registrations,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalRegistrations: total,
      },
    },
  });
});

export const getRegistrationById = catchAsync(async (req, res, next) => {
  const registrationId = req.params.id;

  const registration = await Registration.findById(registrationId).populate([
    {
      path: "event",
      select: "title description category startDate endDate location",
      select: "title description category customCategory startDate endDate location",
      populate: {
        path: "college",
        select: "name code",
      },
    },
    {
      path: "user",
      select: "username email firstName lastName",
    },
    {
      path: "approvedBy",
      select: "username email",
    },
    {
      path: "rejectedBy",
      select: "username email",
    },
  ]);

  if (!registration) {
    return next(new AppError("Registration not found", 404));
  }

  const canViewAsOwner = registration.user?._id?.toString() === req.userId.toString();

  if (!canViewAsOwner && req.userRole !== "admin") {
    const event = await Event.findById(registration.event?._id).select("createdBy");
    if (!event || event.createdBy.toString() !== req.userId.toString()) {
      return next(new AppError("Not authorized to view this registration", 403));
    }
  }

  res.status(200).json({
    success: true,
    data: { registration },
  });
});
