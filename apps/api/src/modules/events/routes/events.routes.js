import express from "express";
import {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  getMyEvents,
  approveEvent,
  rejectEvent,
  getPendingEvents,
  cancelEvent,
  pauseEvent,
  resumeEvent,
} from "../controller/event.controller.js";
import { authenticate, isApprovedCollegeAdmin, isSuperAdmin, optionalAuthenticate } from "../../../common/middleware/auth.js";
import validateRequest, { createEventSchema, updateEventSchema } from "../../../common/middleware/validateMiddleware.js";

const router = express.Router();

                                                                                        
router.get("/", optionalAuthenticate, getEvents);
router.get("/:id", getEvent);

                                                                 
router.post("/create", authenticate, isApprovedCollegeAdmin, validateRequest(createEventSchema), createEvent);
router.get("/my/events", authenticate, isApprovedCollegeAdmin, getMyEvents);

                                         
router.patch("/:id", authenticate, isApprovedCollegeAdmin, validateRequest(updateEventSchema), updateEvent);
router.patch("/:id/cancel", authenticate, isApprovedCollegeAdmin, cancelEvent);
router.patch("/:id/pause", authenticate, isApprovedCollegeAdmin, pauseEvent);
router.patch("/:id/resume", authenticate, isApprovedCollegeAdmin, resumeEvent);
router.delete("/:id", authenticate, isApprovedCollegeAdmin, deleteEvent);

                                       
router.get("/admin/pending-events", authenticate, isSuperAdmin, getPendingEvents);
router.patch("/:id/approve", authenticate, isSuperAdmin, approveEvent);
router.delete("/:id/reject", authenticate, isSuperAdmin, rejectEvent);

export default router;
