
import express from "express";

import {
  getProfile,
  getProfileImage,
  updateProfile,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";
import profileUpload from "../middleware/profileUploadMiddleware.js";

const router = express.Router();

// Public profile data
router.get("/", getProfile);

// Public GridFS image endpoint
router.get("/image/:fileId", getProfileImage);

// Protected profile update
router.put(
  "/",
  protect,
  profileUpload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "heroImage", maxCount: 1 },
  ]),
  updateProfile
);

export default router;

