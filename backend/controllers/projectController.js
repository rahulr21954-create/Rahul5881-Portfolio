import Project from "../models/Project.js";
import fs from "fs/promises";
import path from "path";

import {
  uploadProjectImage,
  deleteProjectImage,
  getProjectImageFile,
  openProjectImageStream,
} from "../config/projectStorage.js";

const uploadDir = path.resolve("uploads/projects");

const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const parseTechStack = (value) => {
  if (Array.isArray(value)) return value;
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed
      : [];
  } catch {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
};

const parseBoolean = (value) =>
  value === true || value === "true";

const getUploadedFiles = (req) =>
  Object.values(req.files || {}).flat();

const getGridFSId = (url) => {
  if (typeof url !== "string") return null;

  const match = url.match(
    /^\/api\/projects\/image\/([a-f\d]{24})$/i
  );

  return match ? match[1] : null;
};

// Delete either a GridFS image or an old local image.
const deleteStoredImage = async (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return;

  const gridFSId = getGridFSId(fileUrl);

  if (gridFSId) {
    await deleteProjectImage(gridFSId);
    return;
  }

  // Backward compatibility for old local project images.
  if (fileUrl.includes("/uploads/projects/")) {
    const filename = path.basename(fileUrl);
    const filePath = path.resolve(uploadDir, filename);

    if (path.dirname(filePath) !== uploadDir) return;

    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error(
          "Legacy project image cleanup error:",
          error.message
        );
      }
    }
  }
};

const cleanupUploadedFiles = async (files = []) => {
  await Promise.all(
    files.map(async (file) => {
      if (file.gridFSId) {
        await deleteProjectImage(file.gridFSId);
      }
    })
  );
};

const uploadFilesToGridFS = async (files = []) => {
  const uploaded = [];

  try {
    for (const file of files) {
      const gridFSId = await uploadProjectImage(file);

      uploaded.push({
        ...file,
        gridFSId,
        url: `/api/projects/image/${gridFSId}`,
      });
    }

    return uploaded;
  } catch (error) {
    await cleanupUploadedFiles(uploaded);
    throw error;
  }
};

// GET: All published projects (Public)
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      status: "published",
    }).sort({
      displayOrder: 1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("GET PROJECTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
};

// GET: Single published project by slug (Public)
export const getProjectBySlug = async (req, res) => {
  try {
    const project = await Project.findOne({
      slug: req.params.slug,
      status: "published",
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("GET PROJECT BY SLUG ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
};

// GET: Project image from GridFS (Public)
export const getProjectImage = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await getProjectImageFile(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "Project image not found",
      });
    }

    const extension = file.filename
      ?.split(".")
      .pop()
      ?.toLowerCase();

    const extensionMimeTypes = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
    };

    const contentType =
      file.metadata?.contentType ||
      file.contentType ||
      extensionMimeTypes[extension];

    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedMimeTypes.includes(contentType)) {
      return res.status(415).json({
        success: false,
        message: "Unsupported image type",
      });
    }

    res.set({
      "Content-Type": contentType,
      "Content-Length": file.length,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });

    const downloadStream = openProjectImageStream(file._id);

    downloadStream.on("error", (error) => {
      console.error("GRIDFS PROJECT IMAGE ERROR:", error);

      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.destroy(error);
      }
    });

    return downloadStream.pipe(res);
  } catch (error) {
    console.error("GET PROJECT IMAGE ERROR:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to load project image",
      });
    }
  }
};

// GET: All projects including drafts (Admin)
export const getAdminProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("GET ADMIN PROJECTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin projects",
    });
  }
};

// POST: Create project (Admin)
export const createProject = async (req, res) => {
  let uploadedFiles = [];

  try {
    const {
      title,
      shortDescription,
      description,
      category,
      liveUrl,
      githubUrl,
      featured,
      status,
      displayOrder,
    } = req.body;

    const thumbnail = req.files?.thumbnail?.[0];
    const images = req.files?.images || [];
    const allFiles = getUploadedFiles(req);

    if (
      !title ||
      !shortDescription ||
      !description ||
      !category ||
      !thumbnail
    ) {
      return res.status(400).json({
        success: false,
        message: "Required fields and thumbnail are mandatory",
      });
    }

    const slug = slugify(title);

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Invalid project title",
      });
    }

    const existingProject = await Project.findOne({ slug });

    if (existingProject) {
      return res.status(409).json({
        success: false,
        message: "A project with this title already exists",
      });
    }

    uploadedFiles = await uploadFilesToGridFS(allFiles);

    const uploadedThumbnail = uploadedFiles.find(
      (file) => file.fieldname === "thumbnail"
    );

    const uploadedImages = uploadedFiles.filter(
      (file) => file.fieldname === "images"
    );

    const project = await Project.create({
      title,
      slug,
      shortDescription,
      description,
      category,
      techStack: parseTechStack(req.body.techStack),

      thumbnail: uploadedThumbnail.url,

      images: uploadedImages.map((file) => file.url),

      liveUrl: liveUrl || "",
      githubUrl: githubUrl || "",
      featured: parseBoolean(featured),

      status: ["draft", "published"].includes(status)
        ? status
        : "draft",

      displayOrder: Number(displayOrder) || 0,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    await cleanupUploadedFiles(uploadedFiles);

    console.error("CREATE PROJECT ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Project already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
};

// PUT: Update project (Admin)
export const updateProject = async (req, res) => {
  let uploadedFiles = [];

  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const {
      title,
      shortDescription,
      description,
      category,
      liveUrl,
      githubUrl,
      featured,
      status,
      displayOrder,
      techStack,
    } = req.body;

    if (title !== undefined) {
      const newSlug = slugify(title);

      if (!newSlug) {
        return res.status(400).json({
          success: false,
          message: "Invalid project title",
        });
      }

      project.title = title;
      project.slug = newSlug;
    }

    if (shortDescription !== undefined)
      project.shortDescription = shortDescription;

    if (description !== undefined)
      project.description = description;

    if (category !== undefined)
      project.category = category;

    if (techStack !== undefined)
      project.techStack = parseTechStack(techStack);

    if (liveUrl !== undefined)
      project.liveUrl = liveUrl;

    if (githubUrl !== undefined)
      project.githubUrl = githubUrl;

    if (featured !== undefined)
      project.featured = parseBoolean(featured);

    if (status !== undefined) {
      if (!["draft", "published"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project status",
        });
      }

      project.status = status;
    }

    if (displayOrder !== undefined)
      project.displayOrder = Number(displayOrder);

    const newThumbnail = req.files?.thumbnail?.[0];
    const newImages = req.files?.images || [];

    const oldImagesToDelete = [];

    // Upload replacement thumbnail and gallery images.
    uploadedFiles = await uploadFilesToGridFS(
      getUploadedFiles(req)
    );

    if (newThumbnail) {
      const uploadedThumbnail = uploadedFiles.find(
        (file) => file.fieldname === "thumbnail"
      );

      oldImagesToDelete.push(project.thumbnail);
      project.thumbnail = uploadedThumbnail.url;
    }

    if (req.files?.images) {
      const uploadedGallery = uploadedFiles.filter(
        (file) => file.fieldname === "images"
      );

      oldImagesToDelete.push(...project.images);

      project.images = uploadedGallery.map(
        (file) => file.url
      );
    }

    await project.save();

    // Delete replaced files only after successful DB save.
    await Promise.all(
      oldImagesToDelete.map(deleteStoredImage)
    );

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    await cleanupUploadedFiles(uploadedFiles);

    console.error("UPDATE PROJECT ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Project title already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
};

// DELETE: Remove project (Admin)
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const filesToDelete = [
      project.thumbnail,
      ...project.images,
    ];

    await project.deleteOne();

    await Promise.all(
      filesToDelete.map(deleteStoredImage)
    );

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("DELETE PROJECT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};
