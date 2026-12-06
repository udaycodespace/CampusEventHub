import { User } from "../model/User.js";
import { Event } from "../../events/model/Event.js";
import { Registration } from "../../registrations/model/Registration.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import AppError from "../../../common/utils/appError.js";

export const getProfile = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.userId).populate("college", "name code email website phone").lean();
    if (!user) return next(new AppError("User not found", 404));

    if (user.role === "student") {
        const registrations = await Registration.find({ user: user._id }).populate("event");
        user.registrations = registrations;
    } else if (user.role === "college_admin") {
        user.createdEvents = await Event.find({ createdBy: user._id });
    }

    res.status(200).json({ success: true, data: { user } });
});

export const updateProfile = catchAsync(async (req, res, next) => {
    const userId = req.userId;
    const { firstName, lastName, phone, officialId } = req.body;

    const user = await User.findById(userId);
    if (!user) return next(new AppError("User not found", 404));

    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.phone = phone || user.phone;
    user.officialId = officialId || user.officialId;

                                                     
    if (user.role === "college_admin" && (firstName || lastName || phone || officialId)) {
        user.isApproved = false;
        user.isActive = false;
        user.accountStatus = "pending_approval";
        await Event.updateMany({ createdBy: userId }, { isVisible: false, isApproved: false });
    }

    await user.save();
    res.status(200).json({ success: true, message: "Profile updated", data: { user } });
});

export const getAllStudentsForCollege = catchAsync(async (req, res, next) => {
                              
    if (!req.user || req.user.role !== "college_admin" || !req.user.college) {
        return next(new AppError("Unauthorized", 403));
    }
    const users = await User.find({
        role: "student",
        college: req.user.college
    }).select("firstName lastName email isApproved isVerified accountStatus rejectionReason officialId phone createdAt");
    res.status(200).json({ success: true, data: { users } });
});
