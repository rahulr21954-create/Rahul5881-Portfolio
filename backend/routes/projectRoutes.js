import express from "express";

import {
  getProjects,
  getProjectBySlug,
  getProjectImage,
  getAdminProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

const projectUpload = upload.fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);

// Public routes
router.get("/", getProjects);

// GridFS image route — keep before dynamic slug route
router.get("/image/:fileId", getProjectImage);

// Admin route
router.get("/admin/all", protect, getAdminProjects);

// Public project details
router.get("/:slug", getProjectBySlug);

// Admin CRUD
router.post("/", protect, projectUpload, createProject);
router.put("/:id", protect, projectUpload, updateProject);
router.delete("/:id", protect, deleteProject);

export default router;
