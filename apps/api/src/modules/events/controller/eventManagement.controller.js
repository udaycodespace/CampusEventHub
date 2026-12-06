import { Registration } from "../../registrations/model/Registration.js";
import { Event } from "../model/Event.js";
import { User } from "../../auth/model/User.js";
import AppError from "../../../common/utils/appError.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import sendEmail, { EmailTemplates } from "../../../common/utils/emailService.js";
import { logAdminAction } from "../../../common/utils/logger.js";
import { notifyUser } from "../../../common/utils/notificationService.js";
import { enrichEventWithLifecycle, enrichEventsWithLifecycle } from "../../../common/utils/lifecycleMapper.js";

export const createEvent = catchAsync(async (req, res, next) => {
  const user = req.user;
  const collegeId = (req.userRole === "admin" && req.body.college) ? req.body.college : user.college;

                                                                                                   
  const { title, description, category, location, startDate, endDate, maxParticipants,
    registrationDeadline, requirements, dosAndDonts, participationRequirements, imageUrl, bannerImage,
    isTeamEvent, minTeamSize, maxTeamSize, participationMode, customCategory, audience } = req.body;

                                               
  if (new Date(startDate) <= new Date()) {
    return next(new AppError("Event start date must be in the future.", 400));
  }

                                                                            
  if (registrationDeadline && new Date(registrationDeadline) >= new Date(startDate)) {
    return next(new AppError("Registration deadline must be before the event start date.", 400));
  }

  if (maxParticipants !== null && maxParticipants !== undefined && Number(maxParticipants) <= 0) {
    return next(new AppError("maxParticipants must be greater than 0 when provided.", 400));
  }

                    
  const duplicate = await Event.findOne({
    title,
    location,
    startDate: new Date(startDate),
    isActive: true
  });

  const event = await Event.create({
    title, description, category, location, startDate, endDate, maxParticipants,
    registrationDeadline,
    registrationClosesAt: req.body.registrationClosesAt || registrationDeadline,
    requirements, dosAndDonts, participationRequirements, imageUrl, bannerImage,
    isTeamEvent, minTeamSize, maxTeamSize, participationMode: participationMode || "solo",
    audience: audience || "all_colleges",
    customCategory: category === "other" ? (customCategory || "") : "",
    college: collegeId,
    createdBy: req.userId,
    isApproved: false,                                      
    status: "pending_approval",                                 
    currentParticipants: 0,                     
  });

               
  await logAdminAction({
    action: "EVENT_CREATE",
    performedBy: req.userId,
    targetId: event._id,
    targetType: "Event",
    details: { title: event.title },
    ipAddress: req.ip,
  });

                                                    
  if (req.userRole === "college_admin") {
                                             
    const superAdmins = await User.find({ role: "admin" }).select("email");
    superAdmins.forEach(async (admin) => {
      await notifyUser({
        recipientId: admin._id,
        type: "ADMIN_ANNOUNCEMENT",
        title: "New Event Pending Approval",
        message: `College Admin ${user.firstName} from ${user.college.name} has created a new event: ${event.title}`,
        link: `/admin`,
      });
    });

                                        
    try {
      const emailPromises = superAdmins.map(admin => {
        const tpl = EmailTemplates.newEventPending(event.title, user.college.name);
        return sendEmail({ email: admin.email, ...tpl });
      });
      Promise.allSettled(emailPromises);
    } catch (err) {
      console.error("Failed to send event pending emails:", err);
    }
  }

  await event.populate([
    { path: "college", select: "name code" },
    { path: "createdBy", select: "firstName lastName email" },
  ]);

  res.status(201).json({
    success: true,
    message: "Event submitted for approval.",
    isDuplicate: !!duplicate,
    data: { event },
  });
});

export const getEvents = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    category,
    college,
    startDate,
    endDate,
    status,
    search,
    availability,
    sort,
  } = req.query;

                        
  const { scope } = req.query;
                                                                                                                                     
  const filter = { isActive: true, isApproved: true, isVisible: true };

  if (req.user && req.userRole === "admin") {
                                                   
    delete filter.isVisible;
    delete filter.isApproved;
    delete filter.isActive;
  } else if (!req.user) {
                                                         
    filter.audience = "all_colleges";
  } else if (req.userRole === "student") {
                                                                                                                        
    const userCollegeId = req.user.college;
    if (scope === "my_college") {
      filter.college = userCollegeId;
    } else if (scope === "other_colleges") {
      filter.college = { $ne: userCollegeId };
      filter.audience = "all_colleges";
    } else {
      filter.$or = [
        { audience: "all_colleges" },
        { audience: "my_college", college: userCollegeId }
      ];
    }
  } else if (req.userRole === "college_admin") {
    filter.college = req.user.college;
  }

                                                            
  if (category) {
    filter.category = category;
  }

  if (college) {
    filter.college = college;
  }

  if (status && status !== "all") {
    filter.status = status;
  } else if (!status && req.userRole !== "admin") {
                                                                                 
    filter.endDate = { $gte: new Date() };
  }
                                                   

                      
  if (startDate || endDate) {
    filter.startDate = {};
    if (startDate) {
      filter.startDate.$gte = new Date(startDate);
    }
    if (endDate) {
      filter.startDate.$lte = new Date(endDate);
    }
  }

                                  
  if (availability === "open") {
                                                                           
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { maxParticipants: null },
        { maxParticipants: 0 },
        { $expr: { $lt: ["$currentParticipants", "$maxParticipants"] } }
      ]
    });
  } else if (availability === "full") {
    filter.$and = filter.$and || [];
    filter.$and.push({
      maxParticipants: { $gt: 0 },
      $expr: { $gte: ["$currentParticipants", "$maxParticipants"] }
    });
  }

                                          
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

               
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

                         
  let sortObj = { startDate: 1 };
  if (sort === "newest") sortObj = { createdAt: -1 };
  else if (sort === "oldest") sortObj = { createdAt: 1 };
  else if (sort === "popularity") sortObj = { currentParticipants: -1 };
  else if (sort === "startDate") sortObj = { startDate: 1 };

               
  const events = await Event.find(filter)
    .populate("college", "name code")
    .populate("createdBy", "firstName lastName")
    .sort(sortObj)
    .skip(skip)
    .limit(limitNum);

                                   
  const total = await Event.countDocuments(filter);

  const enrichedEvents = enrichEventsWithLifecycle(events.map(e => e.toObject()));

  res.status(200).json({
    success: true,
    results: enrichedEvents.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: {
      events: enrichedEvents,
    },
  });
});

export const getEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const event = await Event.findById(id)
    .populate("college", "name code email website")
    .populate("createdBy", "firstName lastName email");

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  const enrichedEvent = enrichEventWithLifecycle(event.toObject());

  res.status(200).json({
    success: true,
    data: {
      event: enrichedEvent,
    },
  });
});

export const updateEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  let event = await Event.findById(id);
  if (!event) {
    return next(new AppError("Event not found", 404));
  }

                      
  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("You can only manage your own events.", 403));
  }

                                                                              
  if (req.body.maxParticipants !== undefined && req.body.maxParticipants < event.currentParticipants) {
    return next(new AppError(`Cannot set max participants lower than current participants (${event.currentParticipants}).`, 400));
  }

                                               
  const criticalChange =
    (req.body.startDate && new Date(req.body.startDate).getTime() !== new Date(event.startDate).getTime()) ||
    (req.body.location && req.body.location !== event.location) ||
    (req.body.title && req.body.title !== event.title);

                                                                                                                 
  const allowedFields = ["title", "description", "category", "customCategory", "location", "audience", "startDate", "endDate", "maxParticipants",
    "registrationDeadline", "requirements", "dosAndDonts", "participationRequirements", "bannerImage", "isTeamEvent",
    "minTeamSize", "maxTeamSize", "participationMode"];

  const sanitizedUpdate = { updatedAt: Date.now() };
  for (const key of allowedFields) {
    if (req.body[key] !== undefined) sanitizedUpdate[key] = req.body[key];
  }

                                                                  
  if (event.isApproved) {
    event.pendingUpdate = sanitizedUpdate;
    event.hasPendingUpdate = true;
    event.status = "paused";
    event.pauseReason = "This event is paused while an update is under review.";
    await event.save();

                        
    const superAdmins = await User.find({ role: "admin" });
    for (const admin of superAdmins) {
      await notifyUser({
        recipientId: admin._id,
        type: "EVENT_UPDATE",
        title: "Event Update Pending",
        message: `Event "${event.title}" was updated and is now pending review.`,
        link: "/superadmin?tab=approvals"
      });
    }

                 
    await logAdminAction({
      action: "EVENT_UPDATE_REQUEST",
      performedBy: req.userId,
      targetId: id,
      targetType: "Event",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Update submitted for review. The event is now paused.",
      data: { event }
    });
  }

                             
  event = await Event.findByIdAndUpdate(
    id,
    sanitizedUpdate,
    { new: true, runValidators: true }
  ).populate([
    { path: "college", select: "name code" },
    { path: "createdBy", select: "firstName lastName email" },
  ]);

               
  await logAdminAction({
    action: "EVENT_UPDATE",
    performedBy: req.userId,
    targetId: id,
    targetType: "Event",
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: { event },
  });
});

export const deleteEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const event = await Event.findById(id);
  if (!event) {
    return next(new AppError("Event not found", 404));
  }

                      
  if (req.userRole !== "admin" && event.createdBy.toString() !== req.userId.toString()) {
    return next(new AppError("You can only delete your own events.", 403));
  }

                                             
  await Event.findByIdAndUpdate(id, { isActive: false, status: "cancelled" });

                               
  try {
    const registrations = await Registration.find({ event: id }).populate("user", "email firstName");
    registrations.forEach(async (reg) => {
      const tpl = EmailTemplates.eventCancelled(event.title);
      await sendEmail({ email: reg.user.email, ...tpl });
    });
  } catch (e) { console.error("Deletion notification failed", e); }

                      
  if (req.userRole !== 'admin') {
    const superAdmins = await User.find({ role: "admin" }).select("email");
    superAdmins.forEach(async (admin) => {
      await notifyUser({
        recipientId: admin._id,
        type: "ADMIN_ANNOUNCEMENT",
        title: "Event Deleted",
        message: `Administrative Notice: Event "${event.title}" has been removed by ${req.user.firstName}.`,
        link: `/superadmin`,
      });
    });
  }

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
  });
});

export const getMyEvents = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    status,
  } = req.query;

                        
  const filter = {
    createdBy: req.userId,
    isActive: true
  };

  if (status) {
    filter.status = status;
  }

               
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

               
  const events = await Event.find(filter)
    .populate("college", "name code")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

                    
  const total = await Event.countDocuments(filter);

  res.status(200).json({
    success: true,
    results: events.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: {
      events,
    },
  });
});

export const registerForEvent = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const event = await Event.findById(id);

  if (!event) {
    return next(new AppError("Event not found", 404));
  }

  if (!event.isApproved || !event.isActive) {
    return next(new AppError("This event is not open for registration", 400));
  }

                   
  if (event.maxParticipants === 0) {
    return next(new AppError("Registration is disabled for this event", 400));
  }

                   
  if (event.registrationDeadline && new Date() > event.registrationDeadline) {
    return next(new AppError("Registration deadline has passed", 400));
  }

                                                         
  if (new Date() > new Date(event.startDate)) {
    return next(new AppError("Registration closed. This event has already started.", 400));
  }

                                
  const existingReg = await Registration.findOne({
    event: id,
    user: req.userId,
    status: { $in: ["approved", "waitlisted", "attended", "no_show"] },
  });
  if (existingReg) {
    return next(new AppError("You are already registered for this event", 400));
  }

  if (event.maxParticipants && event.currentParticipants >= event.maxParticipants) {
    const waitlistPosition = await Registration.countDocuments({ event: id, status: "waitlisted" }) + 1;
    const registration = await Registration.create({
      event: id,
      user: req.userId,
      college: event.college,
      status: "waitlisted",
      waitlistPosition,
      customRequirements: req.body.customResponses,
    });

    await notifyUser({
      recipientId: req.userId,
      type: "REGISTRATION_STATUS",
      title: "Added to Waitlist",
      message: `"${event.title}" is full. You are now waitlisted at position ${waitlistPosition}.`,
      link: `/event/${id}`,
      email: req.user.email,
      shouldSendEmail: true,
    });

    return res.status(200).json({
      success: true,
      message: `Event is full. You are waitlisted at position ${waitlistPosition}.`,
      data: { registration, waitlistPosition },
    });
  }

                                                                 
                                                                      
  const updateQuery = { _id: id, isActive: true, isApproved: true };
  if (event.maxParticipants) {
    updateQuery.currentParticipants = { $lt: event.maxParticipants };
  }

  const updatedEvent = await Event.findOneAndUpdate(
    updateQuery,
    { $inc: { currentParticipants: 1 } },
    { new: true }
  );

  if (!updatedEvent) {
    return next(new AppError("Event reached capacity while you were registering. Please try another event.", 400));
  }

                                
  let registration;
  try {
    registration = await Registration.create({
      event: id,
      user: req.userId,
      college: updatedEvent.college,
      status: "approved",
      approvalDate: new Date(),
      customRequirements: req.body.customResponses,                           
    });
  } catch (err) {
                                                                                 
    await Event.findByIdAndUpdate(id, { $inc: { currentParticipants: -1 } });
    if (err.code === 11000) {
      return next(new AppError("You are already registered for this event", 400));
    }
    throw err;
  }

                         
  await User.findByIdAndUpdate(req.userId, { $push: { registeredEvents: id } });

                   
  await notifyUser({
    recipientId: req.userId,
    type: "REGISTRATION_STATUS",
    title: "Registration Confirmed",
    message: `You are confirmed for "${updatedEvent.title}".`,
    link: `/student/dashboard`,
    email: req.user.email,
    shouldSendEmail: true,
  });

  res.status(200).json({
    success: true,
    message: "Registration confirmed.",
    data: { registration },
  });
});
