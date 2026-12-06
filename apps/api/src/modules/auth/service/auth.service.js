import { Notification } from "../../notifications/model/Notification.js";

export const logAuth = (level, message, meta = {}) => {
    const payload = {
        timestamp: new Date().toISOString(),
        module: "authController",
        level,
        message,
        ...meta,
    };
    const writer = level === "error" ? console.error : console.info;
    writer(JSON.stringify(payload));
};

export const sendInAppNotification = async (userId, title, message, type = "info") => {
    try {
        await Notification.create({
            recipient: userId,
            type,
            title,
            message
        });
    } catch (err) {
        logAuth("error", "Failed to send in-app notification", {
            userId: String(userId),
            type,
            error: err.message,
        });
    }
};
