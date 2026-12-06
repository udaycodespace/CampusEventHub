import { Event } from "../../events/model/Event.js";
import { Registration } from "../../registrations/model/Registration.js";
import { AdminLog } from "../../../common/models/AdminLog.js";
import { Feedback } from "../../feedback/model/Feedback.js";
import catchAsync from "../../../common/utils/catchAsync.js";

export const getPlatformSignals = catchAsync(async (req, res) => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

                                                                                
    const lowRatingRaw = await Feedback.aggregate([
        {
            $group: {
                _id: "$eventId",
                avgRating: { $avg: "$rating" },
                reviewCount: { $sum: 1 },
            },
        },
        { $match: { avgRating: { $lt: 2.5 }, reviewCount: { $gte: 3 } } },
        {
            $lookup: {
                from: "events",
                localField: "_id",
                foreignField: "_id",
                as: "event",
            },
        },
        { $unwind: "$event" },
        {
            $lookup: {
                from: "colleges",
                localField: "event.college",
                foreignField: "_id",
                as: "college",
            },
        },
        { $unwind: { path: "$college", preserveNullAndEmpty: true } },
        {
            $project: {
                eventId: "$_id",
                eventTitle: "$event.title",
                collegeName: { $ifNull: ["$college.name", "Unknown"] },
                avgRating: { $round: ["$avgRating", 2] },
                reviewCount: 1,
            },
        },
        { $sort: { avgRating: 1 } },
        { $limit: 10 },
    ]);

                                                                                
    const noShowRaw = await Registration.aggregate([
        {
            $match: {
                status: { $in: ["attended", "no_show"] },
                createdAt: { $gte: thirtyDaysAgo },
            },
        },
        {
            $group: {
                _id: "$event",
                attended: { $sum: { $cond: [{ $eq: ["$status", "attended"] }, 1, 0] } },
                noShow: { $sum: { $cond: [{ $eq: ["$status", "no_show"] }, 1, 0] } },
            },
        },
        {
            $addFields: {
                total: { $add: ["$attended", "$noShow"] },
                noShowRate: {
                    $cond: [
                        { $gt: [{ $add: ["$attended", "$noShow"] }, 0] },
                        {
                            $divide: [
                                "$noShow",
                                { $add: ["$attended", "$noShow"] },
                            ],
                        },
                        0,
                    ],
                },
            },
        },
        { $match: { noShowRate: { $gt: 0.4 }, total: { $gte: 5 } } },
        {
            $lookup: {
                from: "events",
                localField: "_id",
                foreignField: "_id",
                as: "event",
            },
        },
        { $unwind: "$event" },
        {
            $lookup: {
                from: "colleges",
                localField: "event.college",
                foreignField: "_id",
                as: "college",
            },
        },
        { $unwind: { path: "$college", preserveNullAndEmpty: true } },
        {
            $project: {
                eventId: "$_id",
                eventTitle: "$event.title",
                collegeName: { $ifNull: ["$college.name", "Unknown"] },
                noShowRate: { $round: [{ $multiply: ["$noShowRate", 100] }, 1] },
                attended: 1,
                noShow: 1,
                total: 1,
            },
        },
        { $sort: { noShowRate: -1 } },
        { $limit: 10 },
    ]);

                                                                                
                                                                   
    let frequentEditEvents = [];
    try {
        frequentEditEvents = await AdminLog.aggregate([
            {
                $match: {
                    action: { $in: ["EVENT_UPDATE", "EVENT_EDIT"] },
                    createdAt: { $gte: thirtyDaysAgo },
                    targetType: "Event",
                },
            },
            {
                $group: {
                    _id: "$targetId",
                    editCount: { $sum: 1 },
                    lastEdit: { $max: "$createdAt" },
                },
            },
            { $match: { editCount: { $gte: 3 } } },
            {
                $lookup: {
                    from: "events",
                    localField: "_id",
                    foreignField: "_id",
                    as: "event",
                },
            },
            { $unwind: { path: "$event", preserveNullAndEmpty: true } },
            {
                $lookup: {
                    from: "colleges",
                    localField: "event.college",
                    foreignField: "_id",
                    as: "college",
                },
            },
            { $unwind: { path: "$college", preserveNullAndEmpty: true } },
            {
                $project: {
                    eventId: "$_id",
                    eventTitle: { $ifNull: ["$event.title", "Unknown"] },
                    collegeName: { $ifNull: ["$college.name", "Unknown"] },
                    editCount: 1,
                    lastEdit: 1,
                },
            },
            { $sort: { editCount: -1 } },
            { $limit: 10 },
        ]);
    } catch (_err) {
                                                                      
        frequentEditEvents = [];
    }

                                                                                
    const capacityAnomalies = await Event.find({
        isActive: true,
        isApproved: true,
        $or: [
            { maxParticipants: { $gt: 0, $lt: 5 } },                            
            { maxParticipants: { $gt: 500 } },                                    
        ],
    })
        .populate("college", "name")
        .select("title maxParticipants currentParticipants startDate college status")
        .sort({ maxParticipants: 1 })
        .limit(10);

    const capacityAnomaliesFormatted = capacityAnomalies.map((e) => ({
        eventId: e._id,
        eventTitle: e.title,
        collegeName: e.college?.name || "Unknown",
        maxParticipants: e.maxParticipants,
        currentParticipants: e.currentParticipants,
        anomalyType: e.maxParticipants < 5 ? "very_low_cap" : "very_high_cap",
    }));

    res.status(200).json({
        success: true,
        data: {
            lowRatingAlerts: lowRatingRaw,
            highNoShowEvents: noShowRaw,
            frequentEditEvents,
            capacityAnomalies: capacityAnomaliesFormatted,
            generatedAt: now,
        },
    });
});
