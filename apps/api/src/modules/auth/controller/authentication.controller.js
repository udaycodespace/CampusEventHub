import crypto from "crypto";
import { User } from "../model/User.js";
import sendEmail, { EmailTemplates } from "../../../common/utils/emailService.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import AppError from "../../../common/utils/appError.js";
import sendToken from "../../../common/utils/sendToken.js";
import { logAuth, sendInAppNotification } from "../service/auth.service.js";

export const register = catchAsync(async (req, res, next) => {
    const { email, password, collegeId, customCollegeName, firstName, lastName, phone, officialId, role, username } = req.body;

    const assignedRole = role === "college_admin" ? "college_admin" : "student";

                           
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) return res.status(400).json({ success: false, message: "Email already registered" });

    const existingPhone = await User.findOne({ phone });
    if (existingPhone) return res.status(400).json({ success: false, message: "Phone already registered" });

    const existingStaffId = await User.findOne({ officialId });
    if (existingStaffId) return res.status(400).json({ success: false, message: "Staff ID already registered" });

                              
    const blockedUser = await User.findOne({
        email: email.toLowerCase(),
        notMeCoolingUntil: { $gt: Date.now() }
    });
    if (blockedUser) return res.status(400).json({ success: false, message: "Try again after 24 hours" });

                                     
    let resolvedCollegeId = collegeId;
    if (assignedRole === "student") {
        if (!collegeId && !customCollegeName?.trim()) {
            return next(new AppError("Ask your college admin to sign up as an admin first, or enter your college name if not listed.", 400));
        }
    }

                     
    const token = crypto.randomBytes(32).toString("hex");
    const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);            

    const newUser = new User({
        username: username || email.split("@")[0] + Math.floor(Math.random() * 1000),
        email: email.toLowerCase(),
        password,
        role: assignedRole,
        college: resolvedCollegeId,
        pendingCollegeName: customCollegeName?.trim() || null,
        firstName,
        lastName,
        phone,
        officialId,
        isVerified: false,
        isApproved: false,
        accountStatus: "pending_verification",
        emailVerificationToken: token,
        emailVerificationExpires: tokenExpiry,
        isActive: false
    });

    await newUser.save();

                                                                  
    const baseUrl = process.env.FRONTEND_URL?.split(",")[0] || "http://localhost:5173";
    const verifyUrl = `${baseUrl}/verify-email/${token}`;
    const reportLink = `${baseUrl}/not-me?email=${encodeURIComponent(newUser.email)}`;

    if (assignedRole === "student" && (!collegeId && customCollegeName?.trim())) {
                                                                                    
        try {
            const tpl = {
                subject: "You're on the waitlist — CampusEventHub",
                html: EmailTemplates.studentPendingAdminReady(firstName).html
            };
            await sendEmail({ email: newUser.email, ...tpl });
        } catch (e) {
            logAuth("error", "Waitlist email failed", {
                email: newUser.email,
                error: e.message,
            });
        }
        return res.status(201).json({
            success: true,
            message: "You are on the waitlist. Ask a college official to sign up as an admin for your college."
        });
    }

                                       
    try {
        const tpl = EmailTemplates.onboarding(firstName, verifyUrl, reportLink);
        await sendEmail({ email: newUser.email, ...tpl });
    } catch (e) {
        logAuth("error", "Registration email failed", {
            email: newUser.email,
            error: e.message,
        });
    }

    if (assignedRole === "student" && collegeId) {
        const activeAdmin = await User.findOne({
            role: "college_admin",
            college: collegeId,
            isApproved: true,
            isActive: true,
            accountStatus: "active"
        });

        if (!activeAdmin) {
            try {
                const tpl = EmailTemplates.studentPendingAdminReady(firstName);
                await sendEmail({ email: newUser.email, ...tpl });
            } catch (e) {
                logAuth("error", "Pending-admin email failed", {
                    email: newUser.email,
                    error: e.message,
                });
            }
        }
    }

    res.status(201).json({
        success: true,
        message: "Check your email inbox to confirm it's you. SuperAdmin will review your application after that."
    });
});

export const login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;
    const sanitizedEmail = email?.trim().toLowerCase();

    if (!email || !password) return next(new AppError("Please provide email and password", 400));

    const user = await User.findOne({ email: sanitizedEmail }).populate("college", "name code");
    if (!user) return next(new AppError("Invalid email or password", 401));

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return next(new AppError("Invalid email or password", 401));

                                 
    if (!user.isVerified) {
        return res.status(401).json({
            success: false,
            code: "EMAIL_NOT_VERIFIED",
            message: "Please verify your email first. Check your inbox for the confirmation link."
        });
    }

    if (user.accountStatus === "blocked") {
        return res.status(403).json({
            success: false,
            code: "ACCOUNT_BLOCKED",
            message: "This account has been suspended. Contact support for assistance."
        });
    }

    if (user.accountStatus === "rejected") {
        return res.status(401).json({
            success: false,
            code: "ACCOUNT_REJECTED",
            message: `Your account application was rejected. Reason: ${user.rejectionReason || 'Contact support'}`
        });
    }

    if (!user.isApproved) {
        return res.status(401).json({
            success: false,
            code: "PENDING_APPROVAL",
            message: "Your account is under review. You'll get an email once a decision is made."
        });
    }

    if (!user.isActive) {
        return res.status(403).json({
            success: false,
            code: "ACCOUNT_INACTIVE",
            message: "Your account is inactive. Contact support."
        });
    }

    user.lastLogin = new Date();
    await user.save();

    sendToken(user, 200, res);
});

export const logout = (req, res) => {
    res.cookie("token", "loggedout", {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
    });
    res.status(200).json({ success: true, message: "Logged out successfully" });
};

export const verifyEmail = catchAsync(async (req, res, next) => {
    const { token } = req.params;

    const user = await User.findOne({
        emailVerificationToken: token,
        emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
        const expiredUser = await User.findOne({ emailVerificationToken: token });
        if (expiredUser) return res.status(400).json({ success: false, message: "expired" });
        return res.status(400).json({ success: false, message: "already_verified" });
    }

    user.isVerified = true;
    user.accountStatus = "pending_approval";
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

                    
    if (user.role === "college_admin") {
                            
        const superAdmins = await User.find({ role: "admin" });
        for (const sa of superAdmins) {
            await sendInAppNotification(sa._id, "New Admin Signup", `Admin ${user.firstName} from ${user.pendingCollegeName} is waiting for review.`, "USER_SIGNUP");
        }
    } else if (user.role === "student") {
                               
        const collegeAdmins = await User.find({ role: "college_admin", college: user.college, isApproved: true });
        for (const ca of collegeAdmins) {
            await sendInAppNotification(ca._id, "New Student Signup", `Student ${user.firstName} is waiting for review.`, "USER_SIGNUP");
        }
                                                 
        try {
            const tpl = EmailTemplates.studentPendingAdminApproval(user.firstName);
            await sendEmail({ email: user.email, ...tpl });
        } catch (e) {
            logAuth("error", "Pending approval email to student failed", {
                email: user.email,
                error: e.message,
            });
        }
    }

    res.status(200).json({
        success: true,
        message: "verified",
        data: { role: user.role }
    });
});

export const reportNotMe = catchAsync(async (req, res, next) => {
    const { email, reason } = req.body;
    if (!email) return next(new AppError("Email required", 400));

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(200).json({ success: true, message: "cancelled" });

    user.notMeCount = (user.notMeCount || 0) + 1;

    if (user.notMeCount >= 3) {
        user.notMeCoolingUntil = new Date(Date.now() + 24 * 60 * 60 * 1000);
        user.accountStatus = "blocked";
        user.isActive = false;
        await user.save();

        const tpl = EmailTemplates.registrationCancelled(user.firstName);
        await sendEmail({ email: user.email, ...tpl });

        return res.status(200).json({ success: true, message: "blocked" });
    } else {
        const firstName = user.firstName;
        const userEmail = user.email;
        await User.findByIdAndDelete(user._id);

        const tpl = EmailTemplates.registrationCancelled(firstName);
        await sendEmail({ email: userEmail, ...tpl });

        return res.status(200).json({ success: true, message: "cancelled" });
    }
});

export const resendVerification = catchAsync(async (req, res, next) => {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), isVerified: false });
    if (!user) return res.status(200).json({ success: true, message: "Resent if account exists" });

    const token = crypto.randomBytes(32).toString("hex");
    user.emailVerificationToken = token;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const baseUrl = process.env.FRONTEND_URL?.split(",")[0] || "http://localhost:5173";
    const verifyUrl = `${baseUrl}/verify-email/${token}`;
    const reportLink = `${baseUrl}/not-me?email=${encodeURIComponent(user.email)}`;

    try {
        const tpl = EmailTemplates.onboarding(user.firstName, verifyUrl, reportLink);
        await sendEmail({ email: user.email, ...tpl });
    } catch (e) {
        logAuth("error", "Verification resend email failed", {
            email: user.email,
            error: e.message,
        });
    }

    res.status(200).json({ success: true, message: "Verification link resent." });
});

export const deleteAccountByToken = catchAsync(async (req, res, next) => {
    const { token } = req.params;

    const user = await User.findOne({ emailVerificationToken: token });
    if (!user) {
        return res.status(404).json({ success: false, message: "Invalid or expired token" });
    }

    const firstName = user.firstName;
    const email = user.email;

    await User.findByIdAndDelete(user._id);

    try {
        const tpl = EmailTemplates.registrationCancelled(firstName);
        await sendEmail({ email, ...tpl });
    } catch (err) {
        logAuth("error", "Failed to send cancellation email", {
            email,
            error: err.message,
        });
    }

    res.status(200).json({
        success: true,
        message: "Account has been removed as requested."
    });
});
