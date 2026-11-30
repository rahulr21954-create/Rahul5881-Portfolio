import express from "express";

import {
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";
import profileUpload from "../middleware/profileUploadMiddleware.js";

const router = express.Router();

// Public
router.get("/", getProfile);

// Admin only
router.put(
  "/",
  protect,
  profileUpload.single("profileImage"),
  updateProfile
);

export default router;