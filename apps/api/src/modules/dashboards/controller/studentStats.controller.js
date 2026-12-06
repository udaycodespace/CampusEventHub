import { Event } from "../../events/model/Event.js";
import { User } from "../../auth/model/User.js";
import { College } from "../../colleges/model/College.js";
import { Registration } from "../../registrations/model/Registration.js";
import { Feedback } from "../../feedback/model/Feedback.js";
import catchAsync from "../../../common/utils/catchAsync.js";

export const getStudentStats = catchAsync(async (req, res) => {
    const userId = req.userId;
    const now = new Date();

    const [
        myRegistrations,
        upcomingEvents,
        totalPeers,
        totalSocieties,
        avgPulseResult,
        totalMoments
    ] = await Promise.all([
        Registration.find({ user: userId })
            .populate({
                path: "event",
                select: "title startDate endDate status category location registrationDeadline maxParticipants currentParticipants",
                populate: { path: "college", select: "name code" }
            }),
        Event.find({
            isActive: true,
            isApproved: true,
            startDate: { $gt: now }
        }).sort({ startDate: 1 }).limit(5).populate("college", "name code"),
        User.countDocuments({ role: "student", isActive: true }),
        College.countDocuments({ isActive: true }),
        Feedback.aggregate([
            { $group: { _id: null, avgRating: { $avg: "$rating" } } }
        ]),
        Registration.countDocuments({ status: "attended" })
    ]);

    const approved = myRegistrations.filter(r => r.status === "approved");
    const waitlisted = myRegistrations.filter(r => r.status === "waitlisted");
    const rejected = myRegistrations.filter(r => r.status === "rejected");
    const futureTickets = approved.filter(r => r.event && new Date(r.event.startDate) > now);
    const pastAttended = myRegistrations.filter(r => r.status === "attended");
    const feedbackPending = pastAttended.filter(r => r.event && new Date(r.event.endDate) < now).length;

    const avgPulse = avgPulseResult.length > 0 ? (avgPulseResult[0].avgRating * 2).toFixed(1) : "8.5";                           

                        
    const attendedCount = pastAttended.length;
    let tier = "Campus Novice";
    let nextTierThreshold = 5;
    if (attendedCount >= 20) {
        tier = "Campus Legend";
        nextTierThreshold = 50;
    } else if (attendedCount >= 10) {
        tier = "Campus Pro";
        nextTierThreshold = 20;
    } else if (attendedCount >= 5) {
        tier = "Campus Regular";
        nextTierThreshold = 10;
    }

    const progress = Math.min(100, Math.round((attendedCount / nextTierThreshold) * 100));
    const remaining = Math.max(0, nextTierThreshold - attendedCount);

                                                               
    const deadlineAlerts = upcomingEvents.filter(e =>
        e.registrationDeadline &&
        new Date(e.registrationDeadline) > now &&
        (new Date(e.registrationDeadline) - now) < 24 * 60 * 60 * 1000
    );

    res.status(200).json({
        success: true,
        data: {
            totalRegistrations: myRegistrations.length,
            approvedCount: approved.length,
            waitlistedCount: waitlisted.length,
            rejectedCount: rejected.length,
            futureTickets: futureTickets.length,
            pastAttended: attendedCount,
            feedbackPending,
            recommendedEvents: upcomingEvents,
            deadlineAlerts,
            platformStats: {
                totalPeers: totalPeers > 1000 ? `${(totalPeers / 1000).toFixed(1)}k+` : totalPeers,
                totalSocieties,
                avgPulse,
                totalMoments: totalMoments > 1000 ? `${(totalMoments / 1000).toFixed(1)}m` : totalMoments
            },
            achievement: {
                tier,
                progress,
                remaining,
                nextTierThreshold
            }
        }
    });
});
