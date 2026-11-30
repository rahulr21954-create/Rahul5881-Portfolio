import rateLimit from "express-rate-limit";
import express from "express";
import {
  loginAdmin,
  getCurrentAdmin,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { loginLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();


router.post("/login", loginLimiter, loginAdmin);
router.get("/me", protect, getCurrentAdmin);

export default router;
