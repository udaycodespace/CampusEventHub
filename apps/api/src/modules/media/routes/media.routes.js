import express from "express";
import { upload } from "../../../common/utils/cloudinary.js";
import { authenticate, canManageEvents } from "../../../common/middleware/auth.js";
import { uploadImage } from "../controller/media.controller.js";

const router = express.Router();


router.post("/image", authenticate, canManageEvents, upload.single("image"), uploadImage);

export default router;
