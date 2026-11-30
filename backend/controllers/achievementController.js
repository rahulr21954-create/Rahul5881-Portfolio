
import Achievement from "../models/Achievement.js";

// GET: All Achievements (Public)
export const getAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find().sort({
      displayOrder: 1,
      date: -1,
    });

    res.status(200).json({
      success: true,
      count: achievements.length,
      achievements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch achievements",
    });
  }
};

// POST: Add Achievement (Admin)
export const createAchievement = async (req, res) => {
  try {
    const {
      title,
      organization,
      description,
      date,
      certificateUrl,
      image,
      type,
      displayOrder,
    } = req.body;

    if (!title || !organization) {
      return res.status(400).json({
        success: false,
        message: "Title and organization are required",
      });
    }

    const achievement = await Achievement.create({
      title,
      organization,
      description,
      date,
      certificateUrl,
      image,
      type,
      displayOrder,
    });

    res.status(201).json({
      success: true,
      message: "Achievement added successfully",
      achievement,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add achievement",
    });
  }
};

// PUT: Update Achievement (Admin)
export const updateAchievement = async (req, res) => {
  try {
    const achievement = await Achievement.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: "Achievement not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Achievement updated successfully",
      achievement,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update achievement",
    });
  }
};

// DELETE: Remove Achievement (Admin)
export const deleteAchievement = async (req, res) => {
  try {
    const achievement = await Achievement.findByIdAndDelete(
      req.params.id
    );

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: "Achievement not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Achievement deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete achievement",
    });
  }
};
