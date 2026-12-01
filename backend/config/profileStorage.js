
import mongoose from "mongoose";
import { GridFSBucket, ObjectId } from "mongodb";

const BUCKET_NAME = "profileAssets";

export const getProfileBucket = () => {
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error("MongoDB is not connected.");
  }

  return new GridFSBucket(db, { bucketName: BUCKET_NAME });
};


export const uploadProfileImage = (file) =>
  new Promise((resolve, reject) => {
    const bucket = getProfileBucket();

    const uploadStream = bucket.openUploadStream(file.originalname, {
      metadata: {
        originalName: file.originalname,
        contentType: file.mimetype,
        uploadedAt: new Date(),
      },
    });

    uploadStream.once("error", reject);

    uploadStream.once("finish", () => {
      resolve(uploadStream.id.toString());
    });

    uploadStream.end(file.buffer);
  });


export const deleteProfileImage = async (fileId) => {
  if (!fileId || !ObjectId.isValid(fileId)) return;

  try {
    await getProfileBucket().delete(new ObjectId(fileId));
  } catch (error) {
    // A missing file should not prevent the profile from updating.
    if (error.code !== "ENOENT" && error.code !== 26) {
      console.error("GridFS image deletion failed:", error.message);
    }
  }
};

export const getProfileImageFile = async (fileId) => {
  if (!ObjectId.isValid(fileId)) return null;

  const bucket = getProfileBucket();
  const files = await bucket.find({ _id: new ObjectId(fileId) }).limit(1).toArray();

  return files[0] || null;
};

export const openProfileImageStream = (fileId) =>
  getProfileBucket().openDownloadStream(new ObjectId(fileId));
