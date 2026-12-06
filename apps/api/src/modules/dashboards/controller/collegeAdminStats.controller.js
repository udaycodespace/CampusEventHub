import { Event } from "../../events/model/Event.js";
import { User } from "../../auth/model/User.js";
import { Registration } from "../../registrations/model/Registration.js";
import { Notification } from "../../notifications/model/Notification.js";
import catchAsync from "../../../common/utils/catchAsync.js";

export const getCollegeAdminStats = catchAsync(async (req, res) => {
    const collegeId = req.user.college;
    const now = new Date();

    const [totalEvents, events, totalRegistrations, pendingRegistrations, approvedRegistrations, pendingStudents, notifications] = await Promise.all([
        Event.countDocuments({ college: collegeId, isActive: true }),
        Event.find({ college: collegeId, isActive: true })
            .select("title startDate endDate currentParticipants maxParticipants registrationDeadline isApproved category status")
            .sort({ startDate: -1 }),
        Registration.countDocuments({ college: collegeId }),
        Registration.countDocuments({ college: collegeId, status: "pending" }),
        Registration.countDocuments({ college: collegeId, status: "approved" }),
        User.countDocuments({ role: "student", college: collegeId, accountStatus: "pending_approval", isVerified: true }),
        Notification.find({ recipient: req.userId, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }).sort({ createdAt: -1 }).limit(10)
    ]);

    const upcomingEvents = events.filter(e => new Date(e.startDate) > now);
    const ongoingEvents = events.filter(e => new Date(e.startDate) <= now && new Date(e.endDate) >= now);
    const pastEvents = events.filter(e => new Date(e.endDate) < now);
    const pendingApproval = events.filter(e => !e.isApproved);
    const totalParticipants = events.reduce((s, e) => s + (e.currentParticipants || 0), 0);
    const eventsWithCapacity = events.filter(e => typeof e.maxParticipants === "number" && e.maxParticipants > 0);
    const totalConfiguredCapacity = eventsWithCapacity.reduce((s, e) => s + (e.maxParticipants || 0), 0);
    const averageCapacityPercent = totalConfiguredCapacity > 0
        ? Math.round((totalParticipants / totalConfiguredCapacity) * 100)
        : 0;

                                           
    const deadlineAlerts = events.filter(e =>
        e.registrationDeadline &&
        new Date(e.registrationDeadline) > now &&
        (new Date(e.registrationDeadline) - now) < 48 * 60 * 60 * 1000
    );

                      
    const capacityAlerts = events.filter(e =>
        e.maxParticipants && e.currentParticipants >= e.maxParticipants * 0.8
    );

                      
    const messageMap = {
        EVENT_APPROVE: "Your event was approved and is now live",
        EVENT_REJECT: "Your event application was rejected",
        EVENT_UPDATE: "Your event update is pending review",
        USER_SIGNUP: "A new student registered for your college",
        REGISTRATION_APPROVE: "A registration was approved",
        REGISTRATION_REJECT: "A registration was rejected",
        STUDENT_APPROVE: "You approved a student account",
        STUDENT_REJECT: "You rejected a student account"
    };

    const mappedActivity = notifications.map(n => {
        const type = n.type;
        let displayMessage = messageMap[type] || n.message || "Activity recorded";

        let icon = "*";
        if (type.includes("APPROVE")) icon = "OK";
        else if (type.includes("REJECT")) icon = "X";
        else if (type.includes("CREATE")) icon = "+";
        else if (type.includes("UPDATE")) icon = "~";
        else if (type.includes("SIGNUP")) icon = "U";

        return {
            _id: n._id,
            type: n.type,
            displayMessage,
            icon,
            createdAt: n.createdAt
        };
    });

    res.status(200).json({
        success: true,
        data: {
            totalEvents,
            upcomingCount: upcomingEvents.length,
            ongoingCount: ongoingEvents.length,
            pastCount: pastEvents.length,
            pendingApprovalCount: pendingApproval.length,
            totalRegistrations,
            pendingRegistrations,
            approvedRegistrations,
            pendingStudents,
            totalParticipants,
            totalConfiguredCapacity,
            averageCapacityPercent,
            recentEvents: events.slice(0, 5),
            deadlineAlerts,
            capacityAlerts,
            recentActivity: mappedActivity
        }
    });
});
