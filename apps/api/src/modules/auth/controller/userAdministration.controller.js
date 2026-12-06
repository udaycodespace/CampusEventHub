import { User } from "../model/User.js";
import { College } from "../../colleges/model/College.js";
import { Event } from "../../events/model/Event.js";
import sendEmail, { EmailTemplates } from "../../../common/utils/emailService.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import AppError from "../../../common/utils/appError.js";
import { sendInAppNotification } from "../service/auth.service.js";

export const approveUser = catchAsync(async (req, res, next) => {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError("User not found", 404));

    const collegeAdminCollegeId = req.user.college?.toString();
    if (req.userRole === "college_admin" && (
        user.role !== "student" ||
        !collegeAdminCollegeId ||
        user.college?.toString() !== collegeAdminCollegeId
    )) {
        return next(new AppError("Access denied.", 403));
    }

    if (user.role === "college_admin") {
        if (user.pendingCollegeName && !user.college) {
            const existingCollege = await College.findOne({
                name: { $regex: new RegExp("^" + user.pendingCollegeName.trim() + "$", "i") }
            });

            if (existingCollege) {
                user.college = existingCollege._id;
            } else {
                const uniqueCode = user.pendingCollegeName.split(/\s+/).map(w => w[0]).join('').toUpperCase().substring(0, 4) + Math.floor(1000 + Math.random() * 9000);
                const newCollege = await College.create({
                    name: user.pendingCollegeName.trim(),
                    code: uniqueCode,
                    email: user.email,                                              
                    isActive: true,
                    createdAt: new Date()
                });
                user.college = newCollege._id;
            }
            user.pendingCollegeName = null;
        }
    }

    user.isApproved = true;
    user.isActive = true;
    user.accountStatus = "active";
    await user.save();

    await user.populate("college", "name code");

                 
    const tpl = EmailTemplates.adminApproved(user.firstName, user.college?.name || "the platform");
    await sendEmail({ email: user.email, ...tpl });

                          
    const notifType = user.role === "college_admin" ? "ADMIN_APPROVE" : "STUDENT_APPROVE";
    await sendInAppNotification(user._id, "Account Approved", "Your account has been approved. You can now log in.", notifType);

    res.status(200).json({ success: true, message: "User approved successfully" });
});

export const rejectUser = catchAsync(async (req, res, next) => {
    const { reason } = req.body;
    if (!reason || reason.trim().length < 10) {
        return next(new AppError("Please provide a reason for rejection (min 10 characters).", 400));
    }

    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError("User not found", 404));
    if (user.role === "admin") return next(new AppError("Cannot reject a superadmin account", 403));

    if (user.role === "college_admin") {
        await Event.updateMany(
            { createdBy: user._id },
            { isVisible: false, isApproved: false }
        );
    }

                         
    user.accountStatus = "rejected";
    user.isActive = false;
    user.isApproved = false;
    user.rejectionReason = reason.trim();
    await user.save();

                 
    const tpl = EmailTemplates.adminRejected(user.firstName, reason.trim());
    await sendEmail({ email: user.email, ...tpl });

                        
    const notifType = user.role === "college_admin" ? "ADMIN_REJECT" : "STUDENT_REJECT";
    await sendInAppNotification(
        user._id,
        "Application Not Approved",
        "Your application was rejected. Reason: " + reason.trim(),
        notifType
    );

    res.status(200).json({ success: true, message: "User rejected successfully." });
});

export const getPendingUsers = catchAsync(async (req, res, next) => {
    const users = await User.find({
        role: "college_admin",
        isApproved: false,
        isVerified: true,
        accountStatus: "pending_approval"
    }).populate("college", "name code");
    res.status(200).json({ success: true, data: { users } });
});

export const getPendingStudents = catchAsync(async (req, res, next) => {
    const users = await User.find({
        role: "student",
        college: req.user.college,
        isVerified: true,
        isApproved: false,
        accountStatus: "pending_approval"
    });
    res.status(200).json({ success: true, data: { users } });
});

export const getAllUsers = catchAsync(async (req, res, next) => {
    const users = await User.find({ role: { $ne: "admin" } }).populate("college");
    res.status(200).json({ success: true, data: { users } });
});

export const getAllColleges = catchAsync(async (req, res, next) => {
    const colleges = await College.find();
    res.status(200).json({ success: true, data: { colleges } });
});

export const createStudent = catchAsync(async (req, res, next) => {
    const { firstName, lastName, email, password, college: bodyCollegeId, phone, officialId, username } = req.body;

                                   
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) return next(new AppError("User with this email already exists", 400));

    let targetCollegeId = bodyCollegeId;
                                            
    if (req.userRole === "college_admin") {
        targetCollegeId = req.user.college;
    }

    if (!targetCollegeId && req.userRole !== "admin") {
        return next(new AppError("College ID is required.", 400));
    }

    const newUser = await User.create({
        username: username || email.split("@")[0] + Math.floor(1000 + Math.random() * 9000),
        email: email.toLowerCase(),
        password,
        role: "student",
        college: targetCollegeId,
        firstName,
        lastName,
        phone,
        officialId,
        isVerified: true,
        isApproved: true,
        isActive: true,
        accountStatus: "active"
    });

    res.status(201).json({
        success: true,
        message: "Student account created successfully",
        data: { user: newUser }
    });
});
