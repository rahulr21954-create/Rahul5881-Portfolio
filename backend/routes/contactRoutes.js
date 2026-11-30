import express from "express";
import rateLimit from "express-rate-limit";

import {
  createContactMessage,
  getContactMessages,
  updateContactStatus,
  deleteContactMessage,
} from "../controllers/contactController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Limit public contact submissions
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many messages. Please try again after 15 minutes.",
  },
});

// Public route
router.post("/", contactLimiter, createContactMessage);

// Protected admin routes
router.get("/admin/all", protect, getContactMessages);
router.patch("/:id/status", protect, updateContactStatus);
router.delete("/:id", protect, deleteContactMessage);

export default router;