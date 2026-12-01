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

const cleanupUploadedFiles = async (files) => {
  if (!files) return;

  const uploaded = [
    ...(files.profileImage || []),
    ...(files.heroImage || []),
  ];

  await Promise.all(
    uploaded.map((file) => fs.unlink(file.path).catch(() => {}))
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

    if (updates.socialLinks && typeof updates.socialLinks === "string") {
      try {
        updates.socialLinks = JSON.parse(updates.socialLinks);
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
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // Delete replaced or removed files only after database update succeeds
    if (
      (profileImageFile || req.body.removeProfileImage === "true") &&
      existingProfile?.profileImage &&
      existingProfile.profileImage !== updates.profileImage
    ) {
      await deleteOldProfileImage(existingProfile.profileImage);
    }

    if (
      (heroImageFile || req.body.removeHeroImage === "true") &&
      existingProfile?.heroImage &&
      existingProfile.heroImage !== updates.heroImage
    ) {
      await deleteOldProfileImage(existingProfile.heroImage);
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    // Remove newly uploaded files if database update fails
    await cleanupUploadedFiles(req.files);

    console.error("PROFILE UPDATE ERROR:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Profile update failed",
    });
  }
};
