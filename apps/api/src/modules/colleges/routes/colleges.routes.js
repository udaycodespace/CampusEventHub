import express from "express";
import { authenticate, isSuperAdmin, sameCollegeOrAdmin } from "../../../common/middleware/auth.js";
import {
  getColleges,
  getCollege,
  hasActiveAdmin,
  createCollege,
  updateCollege,
  deleteCollege,
  getCollegeUsers,
} from "../controller/colleges.controller.js";

const router = express.Router();


router.get("/", getColleges);


router.get("/:id", getCollege);


router.get("/:id/has-active-admin", hasActiveAdmin);


router.post("/", authenticate, isSuperAdmin, createCollege);


router.put("/:id", authenticate, isSuperAdmin, updateCollege);


router.delete("/:id", authenticate, isSuperAdmin, deleteCollege);


router.get("/:collegeId/users", authenticate, sameCollegeOrAdmin, getCollegeUsers);

export default router;
