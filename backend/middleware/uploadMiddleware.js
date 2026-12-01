import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const projectUploadDir = path.resolve("uploads/projects");
const profileUploadDir = path.resolve("uploads/profile");

fs.mkdirSync(projectUploadDir, { recursive: true });
fs.mkdirSync(profileUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const isProfileAsset =
      file.fieldname === "profileImage" || file.fieldname === "heroImage";

    cb(null, isProfileAsset ? profileUploadDir : projectUploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName = `${crypto.randomUUID()}${path
      .extname(file.originalname)
      .toLowerCase()}`;

    cb(null, uniqueName);
  },
});

const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

const fileFilter = (req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG and WEBP images are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 6,
  },
});

export const uploadProfileMedia = upload.fields([
  { name: "profileImage", maxCount: 1 },
  { name: "heroImage", maxCount: 1 },
]);

export default upload;
