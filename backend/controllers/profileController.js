import Profile from "../models/Profile.js";
import fs from "fs/promises";
import path from "path";

const deleteOldProfileImage = async (imageUrl) => {
  try {
    if (!imageUrl || !imageUrl.startsWith("/uploads/profile/")) {
      return;
    }

    const filename = path.basename(imageUrl);
    const imagePath = path.resolve("uploads/profile", filename);

    await fs.unlink(imagePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Old profile image cleanup failed:", error);
    }
  }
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

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

// PUT: Create or Update Profile (Admin)
export const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "headline",
      "bio",
      "resumeUrl",
      "email",
      "location",
      "socialLinks",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.socialLinks &&
      typeof updates.socialLinks === "string"
    ) {
      try {
        updates.socialLinks = JSON.parse(updates.socialLinks);
      } catch {
        if (req.file) {
          await fs.unlink(req.file.path).catch(() => {});
        }

        return res.status(400).json({
          success: false,
          message: "Invalid socialLinks JSON",
        });
      }
    }

    const existingProfile = await Profile.findOne();

    if (req.file) {
      updates.profileImage = `/uploads/profile/${req.file.filename}`;
    }

    const profile = await Profile.findOneAndUpdate(
      {},
      { $set: updates },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // Delete previous image only after successful database update.
    if (req.file && existingProfile?.profileImage) {
      await deleteOldProfileImage(existingProfile.profileImage);
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    // Remove newly uploaded file if database update fails.
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }

    console.error("PROFILE UPDATE ERROR:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Profile update failed",
    });
  }
};