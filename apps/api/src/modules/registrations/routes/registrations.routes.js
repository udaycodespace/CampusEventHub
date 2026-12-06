import express from "express";
import {
  registerForEvent,
  getEventRegistrations,
  getMyRegistrations,
  approveRegistration,
  rejectRegistration,
  cancelRegistration,
  markAttendance,
  exportRegistrations,
  getRegistrationStats,
  getAllRegistrations,
  getRegistrationById,
  confirmWaitlist,
  getWaitlistByEvent,
} from "../controller/registration.controller.js";
import { authenticate, isStudent, canManageEvents, isSuperAdmin } from "../../../common/middleware/auth.js";

const router = express.Router();

                          
router.get("/my", authenticate, isStudent, getMyRegistrations);
router.patch("/:id/confirm-waitlist", authenticate, isStudent, confirmWaitlist);

                                          
router.post("/register/:eventId", authenticate, isStudent, registerForEvent);
router.get("/:id", authenticate, getRegistrationById);
router.delete("/:id", authenticate, isStudent, cancelRegistration);

                               
router.get("/event/:eventId", authenticate, canManageEvents, getEventRegistrations);
router.get("/event/:eventId/export", authenticate, canManageEvents, exportRegistrations);
router.patch("/:id/approve", authenticate, canManageEvents, approveRegistration);
router.patch("/:id/reject", authenticate, canManageEvents, rejectRegistration);
router.patch("/:id/attendance", authenticate, canManageEvents, markAttendance);
router.get("/event/:eventId/waitlist", authenticate, canManageEvents, getWaitlistByEvent);

router.get("/stats/:eventId", authenticate, canManageEvents, getRegistrationStats);
router.get("/", authenticate, isSuperAdmin, getAllRegistrations);

export default router;
