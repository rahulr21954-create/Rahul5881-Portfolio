
import Skill from "../models/Skill.js";

// GET: All Skills (Public)
export const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find().sort({
      displayOrder: 1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch skills",
    });
  }
};

// POST: Add Skill (Admin)
export const createSkill = async (req, res) => {
  try {
    const { name, category, proficiency, icon, displayOrder } =
      req.body;

    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: "Skill name and category are required",
      });
    }

    const skill = await Skill.create({
      name,
      category,
      proficiency,
      icon,
      displayOrder,
    });

    res.status(201).json({
      success: true,
      message: "Skill added successfully",
      skill,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add skill",
    });
  }
};

// PUT: Update Skill (Admin)
export const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Skill updated successfully",
      skill,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update skill",
    });
  }
};

// DELETE: Remove Skill (Admin)
export const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete skill",
    });
  }
};
