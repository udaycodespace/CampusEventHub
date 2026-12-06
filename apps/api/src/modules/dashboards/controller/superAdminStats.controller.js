import { Event } from "../../events/model/Event.js";
import { User } from "../../auth/model/User.js";
import { College } from "../../colleges/model/College.js";
import { Registration } from "../../registrations/model/Registration.js";
import { Notification } from "../../notifications/model/Notification.js";
import catchAsync from "../../../common/utils/catchAsync.js";

export const getSuperAdminStats = catchAsync(async (req, res) => {
    const now = new Date();

    const [
        totalColleges,
        totalEvents,
        totalStudents,
        totalCollegeAdmins,
        pendingAdmins,
        pendingStudents,
        pendingEvents,
        totalRegistrations,
        approvedRegistrations,
        pendingRegistrations,
        recentLogs,
        allEvents,
        registrationsThisMonth,
    ] = await Promise.all([
        College.countDocuments({}),
        Event.countDocuments({ isActive: true }),
        User.countDocuments({ role: "student" }),
        User.countDocuments({ role: "college_admin" }),
        User.countDocuments({ role: "college_admin", accountStatus: "pending_approval", isVerified: true, isApproved: false }),
        User.countDocuments({ role: "student", accountStatus: "pending_approval", isVerified: true, isApproved: false }),
        Event.countDocuments({ isApproved: false, isActive: true }),
        Registration.countDocuments({}),
        Registration.countDocuments({ status: "approved" }),
        Registration.countDocuments({ status: "pending" }),
        null,                                                
        Event.find({ isActive: true }).select("title startDate endDate currentParticipants maxParticipants registrationDeadline isApproved college category")
            .populate("college", "name code").sort({ startDate: 1 }).limit(20),
        Registration.countDocuments({
            createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
        }),
    ]);

                                                                    
    const deadlineAlerts = allEvents.filter(e =>
        e.registrationDeadline &&
        new Date(e.registrationDeadline) > now &&
        (new Date(e.registrationDeadline) - now) < 48 * 60 * 60 * 1000
    );

                                         
    const capacityAlerts = allEvents.filter(e =>
        e.maxParticipants && e.currentParticipants >= e.maxParticipants * 0.8
    );

                     
    const ongoingEvents = allEvents.filter(e =>
        new Date(e.startDate) <= now && new Date(e.endDate) >= now
    ).length;

                                  
    const allowedTypes = [
        "EVENT_CREATE", "EVENT_APPROVE", "EVENT_REJECT",
        "EVENT_UPDATE", "ADMIN_APPROVE", "ADMIN_REJECT",
        "STUDENT_APPROVE", "STUDENT_REJECT",
        "COLLEGE_CREATE", "REGISTRATION_APPROVE",
        "REGISTRATION_REJECT", "USER_SIGNUP"
    ];

    const notifications = await Notification.find({
        $or: [
            { type: { $in: allowedTypes } },
            { recipient: req.userId }
        ],
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    })
        .sort({ createdAt: -1 })
        .limit(10);

    const messageMap = {
        EVENT_CREATE: "New event submitted for review",
        EVENT_APPROVE: "An event was approved and is now live",
        EVENT_REJECT: "An event was rejected",
        EVENT_UPDATE: "An event update is pending review",
        ADMIN_APPROVE: "A college admin was approved",
        ADMIN_REJECT: "A college admin application was rejected",
        STUDENT_APPROVE: "A student account was approved",
        STUDENT_REJECT: "A student application was rejected",
        COLLEGE_CREATE: "A new college was added",
        REGISTRATION_APPROVE: "A student registration was approved",
        REGISTRATION_REJECT: "A student registration was rejected",
        USER_SIGNUP: "A new user is awaiting approval",
    };

    const mappedActivity = notifications.map(n => {
        const type = n.type;
        let displayMessage = messageMap[type] || n.message || "Platform activity";

        let icon = "*";
        if (type.includes("APPROVE")) icon = "OK";
        else if (type.includes("REJECT")) icon = "X";
        else if (type.includes("CREATE")) icon = "+";
        else if (type.includes("UPDATE")) icon = "~";
        else if (type.includes("COLLEGE")) icon = "C";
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
            totalColleges,
            totalEvents,
            totalStudents,
            totalCollegeAdmins,
            pendingAdmins,
            pendingStudents,
            pendingEvents,
            totalRegistrations,
            approvedRegistrations,
            pendingRegistrations,
            ongoingEvents,
            deadlineAlerts,
            capacityAlerts,
            recentActivity: mappedActivity,
            registrationsThisMonth,
        }
    });
});
