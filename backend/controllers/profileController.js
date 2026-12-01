
import Profile from "../models/Profile.js";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.resolve("uploads/profile");

const deleteOldProfileImage = async (imageUrl) => {
  try {
    if (
      !imageUrl ||
      typeof imageUrl !== "string" ||
      !imageUrl.startsWith("/uploads/profile/")
    ) {
      return;
    }

    const filename = path.basename(imageUrl);
    if (!filename || filename !== imageUrl.split("/").pop()) return;

    await fs.unlink(path.join(UPLOAD_DIR, filename));
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Old profile image cleanup failed:", error);
    }
  }
};

const cleanupUploadedFiles = async (files) => {
  if (!files) return;

  const uploadedFiles = [
    ...(files.profileImage || []),
    ...(files.heroImage || []),
  ];

  await Promise.all(
    uploadedFiles
      .filter((file) => file?.path)
      .map((file) => fs.unlink(file.path).catch((error) => {
        if (error.code !== "ENOENT") {
          console.error("Uploaded file cleanup failed:", error);
        }
      }))
  );
};

// GET: Public Profile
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

// PUT: Create or Update Profile
export const updateProfile = async (req, res) => {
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
        await cleanupUploadedFiles(req.files);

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
      updates.profileImage = `/uploads/profile/${profileImageFile.filename}`;
    } else if (req.body.removeProfileImage === "true") {
      updates.profileImage = "";
    }

    if (heroImageFile) {
      updates.heroImage = `/uploads/profile/${heroImageFile.filename}`;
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

    // Delete old images only after successful DB update.
    if (
      existingProfile?.profileImage &&
      (profileImageFile || req.body.removeProfileImage === "true") &&
      existingProfile.profileImage !== updates.profileImage
    ) {
      await deleteOldProfileImage(existingProfile.profileImage);
    }

    if (
      existingProfile?.heroImage &&
      (heroImageFile || req.body.removeHeroImage === "true") &&
      existingProfile.heroImage !== updates.heroImage
    ) {
      await deleteOldProfileImage(existingProfile.heroImage);
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    await cleanupUploadedFiles(req.files);

    console.error("PROFILE UPDATE ERROR:", error);

    const isValidationError =
      error.name === "ValidationError" ||
      error.name === "CastError";

    return res.status(isValidationError ? 400 : 500).json({
      success: false,
      message: error.message || "Profile update failed",
    });
  }
};

