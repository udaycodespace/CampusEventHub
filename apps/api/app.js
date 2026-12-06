import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./src/modules/auth/routes/auth.routes.js";
import collegeRoutes from "./src/modules/colleges/routes/colleges.routes.js";
import eventRoutes from "./src/modules/events/routes/events.routes.js";
import dashboardRoutes from "./src/modules/dashboards/routes/dashboards.routes.js";
import notificationRoutes from "./src/modules/notifications/routes/notifications.routes.js";
import registrationRoutes from "./src/modules/registrations/routes/registrations.routes.js";
import mediaRoutes from "./src/modules/media/routes/media.routes.js";
import feedbackRoutes from "./src/modules/feedback/routes/feedback.routes.js";
import commentsRoutes from "./src/modules/comments/routes/comments.routes.js";
import internalJobsRoutes from "./src/modules/events/routes/internalJobs.routes.js";
import globalErrorHandler from "./src/common/middleware/errorMiddleware.js";
import AppError from "./src/common/utils/appError.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsPath = path.join(__dirname, "uploads");

const app = express();
app.set("trust proxy", 1);
app.use(helmet());

const corsMiddleware = cors({
  origin: process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((origin) => origin.trim()).filter(Boolean)
    : ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
  credentials: true,
});

app.use((req, res, next) => {
  if (req.path === "/api/internal/jobs" || req.path.startsWith("/api/internal/jobs/")) {
    return next();
  }
  return corsMiddleware(req, res, next);
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

app.use("/uploads", express.static(uploadsPath));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: {
    success: false,
    message: "Too many attempts from this IP, please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/dashboards", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/comments", commentsRoutes);
app.use("/api/internal/jobs", internalJobsRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    status: "Backend running",
    message: "CampusEventHub API is ready",
    version: "1.0.0",
  });
});

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    uptime: process.uptime(),
    db: connected ? "connected" : "disconnected",
  });
});

app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

export default app;
