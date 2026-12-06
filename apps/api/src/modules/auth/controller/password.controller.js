import crypto from "crypto";
import { User } from "../model/User.js";
import sendEmail, { EmailTemplates } from "../../../common/utils/emailService.js";
import catchAsync from "../../../common/utils/catchAsync.js";
import AppError from "../../../common/utils/appError.js";

                         
export const requestPasswordReset = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

                                                         
  if (!user) {
    return res.status(200).json({
      success: true,
      message: "If the email exists, a reset link will be sent.",
    });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);          

  user.passwordResetToken = resetToken;
  user.passwordResetExpires = resetTokenExpiry;
  await user.save();

  const baseUrl = process.env.FRONTEND_URL?.split(",")[0] || "http://localhost:5173";
  const resetUrl = `${baseUrl}/reset-password/${resetToken}`;
  const message = `Forgot your password? Reset it here: ${resetUrl}. If you didn't, please ignore.`;

  try {
    const tpl = EmailTemplates.passwordReset(resetUrl);
    await sendEmail({ email: user.email, ...tpl });
    res.status(200).json({
      success: true,
      message: "If the email exists, a reset link will be sent.",
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    return next(new AppError("Error sending email. Try again later.", 500));
  }
});

                 
export const resetPassword = catchAsync(async (req, res, next) => {
  const { token, newPassword } = req.body;

  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new AppError("Invalid or expired reset token", 400));
  }

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password reset successfully",
  });
});

                                       
export const changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.userId;

  const user = await User.findById(userId);
  if (!user || !(await user.comparePassword(currentPassword))) {
    return next(new AppError("Current password is incorrect", 400));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
});
