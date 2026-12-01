import mongoose from "mongoose";
import { GridFSBucket, ObjectId } from "mongodb";

const BUCKET_NAME = "projectAssets";

export const getProjectBucket = () => {
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error("MongoDB is not connected");
  }

  return new GridFSBucket(db, {
    bucketName: BUCKET_NAME,
  });
};

export const uploadProjectImage = (file) =>
  new Promise((resolve, reject) => {
    try {
      const bucket = getProjectBucket();

      const uploadStream = bucket.openUploadStream(
        file.originalname,
        {
          metadata: {
            originalName: file.originalname,
            contentType: file.mimetype,
            uploadedAt: new Date(),
          },
        }
      );

      uploadStream.once("error", reject);

      uploadStream.once("finish", () => {
        resolve(uploadStream.id.toString());
      });

      uploadStream.end(file.buffer);
    } catch (error) {
      reject(error);
    }
  });

export const deleteProjectImage = async (fileId) => {
  if (!fileId || !ObjectId.isValid(fileId)) return;

  try {
    await getProjectBucket().delete(new ObjectId(fileId));
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== 26) {
      console.error(
        "GridFS project image deletion failed:",
        error.message
      );
    }
  }
};

export const getProjectImageFile = async (fileId) => {
  if (!ObjectId.isValid(fileId)) return null;

  const files = await getProjectBucket()
    .find({ _id: new ObjectId(fileId) })
    .limit(1)
    .toArray();

  return files[0] || null;
};

export const openProjectImageStream = (fileId) =>
  getProjectBucket().openDownloadStream(
    new ObjectId(fileId)
  );
