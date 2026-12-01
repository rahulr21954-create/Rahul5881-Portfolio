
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

