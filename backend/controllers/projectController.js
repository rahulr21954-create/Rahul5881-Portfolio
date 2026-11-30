
import Project from "../models/Project.js";
import fs from "fs/promises";
import path from "path";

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
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
};

const parseBoolean = (value) =>
  value === true || value === "true";

const cleanupFiles = async (files = []) => {
  await Promise.all(
    files.map(async (file) => {
      try {
        const filePath = path.resolve(file.path);

        if (path.dirname(filePath) === uploadDir) {
          await fs.unlink(filePath);
        }
      } catch (error) {
        console.error("File cleanup error:", error.message);
      }
    })
  );
};

// GET: All published projects (Public)
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      status: "published",
    }).sort({ displayOrder: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    res.status(500).json({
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

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
};

// GET: All projects including drafts (Admin)
export const getAdminProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch admin projects",
    });
  }
};

// POST: Create project (Admin)
export const createProject = async (req, res) => {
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

    if (
      !title ||
      !shortDescription ||
      !description ||
      !category ||
      !thumbnail
    ) {
      await cleanupFiles(Object.values(req.files || {}).flat());

      return res.status(400).json({
        success: false,
        message: "Required fields and thumbnail are mandatory",
      });
    }

    const slug = slugify(title);

    if (!slug) {
      await cleanupFiles(Object.values(req.files || {}).flat());

      return res.status(400).json({
        success: false,
        message: "Invalid project title",
      });
    }

    const existingProject = await Project.findOne({ slug });

    if (existingProject) {
      await cleanupFiles(Object.values(req.files || {}).flat());

      return res.status(409).json({
        success: false,
        message: "A project with this title already exists",
      });
    }

    const project = await Project.create({
      title,
      slug,
      shortDescription,
      description,
      category,
      techStack: parseTechStack(req.body.techStack),
      thumbnail: `/uploads/projects/${thumbnail.filename}`,
      images: images.map(
        (file) => `/uploads/projects/${file.filename}`
      ),
      liveUrl: liveUrl || "",
      githubUrl: githubUrl || "",
      featured: parseBoolean(featured),
      status: ["draft", "published"].includes(status)
        ? status
        : "draft",
      displayOrder: Number(displayOrder) || 0,
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    await cleanupFiles(Object.values(req.files || {}).flat());

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Project already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
};

// PUT: Update project (Admin)
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      await cleanupFiles(Object.values(req.files || {}).flat());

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
      project.title = title;
      project.slug = slugify(title);
    }

    if (shortDescription !== undefined)
      project.shortDescription = shortDescription;

    if (description !== undefined)
      project.description = description;

    if (category !== undefined)
      project.category = category;

    if (techStack !== undefined)
      project.techStack = parseTechStack(techStack);

    if (liveUrl !== undefined) project.liveUrl = liveUrl;
    if (githubUrl !== undefined) project.githubUrl = githubUrl;

    if (featured !== undefined)
      project.featured = parseBoolean(featured);

    if (status !== undefined) {
      if (!["draft", "published"].includes(status)) {
        await cleanupFiles(Object.values(req.files || {}).flat());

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

    if (newThumbnail) {
      const oldThumbnail = project.thumbnail;

      project.thumbnail =
        `/uploads/projects/${newThumbnail.filename}`;

      // Remove old thumbnail after successful database save
      req.oldFiles = [oldThumbnail];
    }

    if (req.files?.images) {
      const oldImages = project.images;

      project.images = newImages.map(
        (file) => `/uploads/projects/${file.filename}`
      );

      req.oldFiles = [...(req.oldFiles || []), ...oldImages];
    }

    await project.save();

    // Remove replaced files
    for (const fileUrl of req.oldFiles || []) {
      const filename = path.basename(fileUrl);
      const filePath = path.join(uploadDir, filename);

      try {
        await fs.unlink(filePath);
      } catch (error) {
        console.error("Old image cleanup error:", error.message);
      }
    }

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    await cleanupFiles(Object.values(req.files || {}).flat());

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Project title already exists",
      });
    }

    res.status(500).json({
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

    for (const fileUrl of filesToDelete) {
      const filename = path.basename(fileUrl);
      const filePath = path.join(uploadDir, filename);

      try {
        await fs.unlink(filePath);
      } catch (error) {
        console.error("Image deletion error:", error.message);
      }
    }

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};
