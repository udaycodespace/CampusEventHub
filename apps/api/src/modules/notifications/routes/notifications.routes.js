import express from "express";
import { getMyNotifications, markAsRead } from "../controller/notification.controller.js";
import { authenticate } from "../../../common/middleware/auth.js";

const router = express.Router();

router.get("/", authenticate, getMyNotifications);
router.patch("/read", authenticate, markAsRead);

export default router;
