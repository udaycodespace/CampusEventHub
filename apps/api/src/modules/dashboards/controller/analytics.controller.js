import { Event } from "../../events/model/Event.js";
import { Registration } from "../../registrations/model/Registration.js";
import catchAsync from "../../../common/utils/catchAsync.js";

export const getAnalytics = catchAsync(async (req, res) => {
    const role = req.userRole;
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));

    let registrationTrend = [];
    let categoryDistribution = [];
    let collegeParticipation = [];

    if (role === 'admin') {
                               
                                               
        registrationTrend = await Registration.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

                                   
        categoryDistribution = await Event.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            }
        ]);

                                            
        collegeParticipation = await Registration.aggregate([
            {
                $group: {
                    _id: "$college",
                    count: { $sum: 1 }
                }
            },
            { $lookup: { from: "colleges", localField: "_id", foreignField: "_id", as: "collegeDetails" } },
            { $unwind: "$collegeDetails" },
            {
                $project: {
                    name: "$collegeDetails.name",
                    count: 1
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

                                                                                    
        if (!collegeParticipation.length) {
            collegeParticipation = await Event.aggregate([
                { $match: { isActive: true } },
                {
                    $group: {
                        _id: "$college",
                        count: { $sum: 1 }
                    }
                },
                { $lookup: { from: "colleges", localField: "_id", foreignField: "_id", as: "collegeDetails" } },
                { $unwind: "$collegeDetails" },
                {
                    $project: {
                        name: "$collegeDetails.name",
                        count: 1
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]);
        }

    } else if (role === 'college_admin') {
                                  
        const collegeId = req.user.college;

                                                  
        registrationTrend = await Registration.aggregate([
            { $match: { college: collegeId, createdAt: { $gte: thirtyDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

                                         
        categoryDistribution = await Event.aggregate([
            { $match: { college: collegeId, isActive: true } },
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            }
        ]);

                                        
        collegeParticipation = await Event.aggregate([
            { $match: { college: collegeId, isActive: true } },
            { $sort: { currentParticipants: -1 } },
            { $limit: 5 },
            {
                $project: {
                    name: "$title",
                    count: "$currentParticipants"
                }
            }
        ]);
    }

    res.status(200).json({
        success: true,
        data: {
            registrationTrend,
            categoryDistribution,
            collegeParticipation
        }
    });
});
