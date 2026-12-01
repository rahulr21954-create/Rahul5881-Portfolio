
import Profile from "../models/Profile.js";
import fs from "fs/promises";
import path from "path";

import {
  uploadProfileImage,
  deleteProfileImage,
  getProfileImageFile,
  openProfileImageStream,
} from "../config/profileStorage.js";

const UPLOAD_DIR = path.resolve("uploads/profile");

const getGridFSId = (imageUrl) => {
  if (typeof imageUrl !== "string") return null;

  const match = imageUrl.match(/^\/api\/profile\/image\/([a-f\d]{24})$/i);
  return match ? match[1] : null;
};

const deleteOldProfileImage = async (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== "string") return;

  const gridFSId = getGridFSId(imageUrl);

  if (gridFSId) {
    await deleteProfileImage(gridFSId);
    return;
  }

  // Clean up images uploaded by the old disk-storage implementation.
  if (imageUrl.startsWith("/uploads/profile/")) {
    const filename = path.basename(imageUrl);

    if (!filename || filename !== imageUrl.split("/").pop()) return;

    try {
      await fs.unlink(path.join(UPLOAD_DIR, filename));
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Legacy profile image cleanup failed:", error.message);
      }
    }
  }
};

const cleanupNewImages = async (imageIds) => {
  await Promise.all(
    imageIds.filter(Boolean).map((id) => deleteProfileImage(id))
  );
};

export const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

// Public endpoint used by Hero and About image URLs.
export const getProfileImage = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await getProfileImageFile(fileId);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    // Read MIME type from GridFS metadata.
    // Fallback supports images uploaded before this fix.
    const extension = file.filename?.split(".").pop()?.toLowerCase();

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

    const downloadStream = openProfileImageStream(file._id);

    downloadStream.on("error", (error) => {
      console.error("GRIDFS IMAGE STREAM ERROR:", error);

      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.destroy(error);
      }
    });

    downloadStream.pipe(res);
  } catch (error) {
    console.error("GET PROFILE IMAGE ERROR:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to load image",
      });
    }
  }
};

export const updateProfile = async (req, res) => {
  const newlyUploadedIds = [];

  try {
    const allowedFields = [
      "name",
      "headline",
      "bio",
      "resumeUrl",
      "email",
      "location",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (req.body.socialLinks !== undefined) {
      try {
        updates.socialLinks =
          typeof req.body.socialLinks === "string"
            ? JSON.parse(req.body.socialLinks)
            : req.body.socialLinks;
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid socialLinks JSON",
        });
      }
    }

    const existingProfile = await Profile.findOne();

    const profileImageFile = req.files?.profileImage?.[0];
    const heroImageFile = req.files?.heroImage?.[0];

    if (profileImageFile) {
      const imageId = await uploadProfileImage(profileImageFile);
      newlyUploadedIds.push(imageId);

      updates.profileImage = `/api/profile/image/${imageId}`;
    } else if (req.body.removeProfileImage === "true") {
      updates.profileImage = "";
    }

    if (heroImageFile) {
      const imageId = await uploadProfileImage(heroImageFile);
      newlyUploadedIds.push(imageId);

      updates.heroImage = `/api/profile/image/${imageId}`;
    } else if (req.body.removeHeroImage === "true") {
      updates.heroImage = "";
    }

    const profile = await Profile.findOneAndUpdate(
      {},
      { $set: updates },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // Delete old files only after the database update succeeds.
    if (
      existingProfile?.profileImage &&
      (profileImageFile || req.body.removeProfileImage === "true") &&
      existingProfile.profileImage !== profile.profileImage
    ) {
      await deleteOldProfileImage(existingProfile.profileImage);
    }

    if (
      existingProfile?.heroImage &&
      (heroImageFile || req.body.removeHeroImage === "true") &&
      existingProfile.heroImage !== profile.heroImage
    ) {
      await deleteOldProfileImage(existingProfile.heroImage);
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    // If the profile update fails, remove newly uploaded GridFS files.
    await cleanupNewImages(newlyUploadedIds);

    console.error("PROFILE UPDATE ERROR:", error);

    const isValidationError =
      error.name === "ValidationError" || error.name === "CastError";

    return res.status(isValidationError ? 400 : 500).json({
      success: false,
      message: error.message || "Profile update failed",
    });
  }
};

