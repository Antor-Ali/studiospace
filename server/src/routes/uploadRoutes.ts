
import { Router } from "express";
import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { protect, AuthRequest } from "../middleware/authMiddleware";

const router = Router();

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

/**
 * POST /api/upload/image
 * Body: { image: "<data URL, e.g. data:image/png;base64,...>" }
 * Saves the file under server/uploads and returns its public URL.
 * Requires a logged-in host (HTTPOnly cookie JWT).
 */
router.post("/image", protect, async (req: AuthRequest, res) => {
  try {
    const { image } = req.body;

    if (typeof image !== "string" || image.length === 0) {
      return res.status(400).json({
        message: "Image data is required.",
      });
    }

    const match = image.match(/^data:(image\/[a-z+.-]+);base64,(.+)$/);

    if (!match) {
      return res.status(400).json({
        message: "Send the image as a base64 data URL.",
      });
    }

    const mime = match[1];
    const extension = ALLOWED_TYPES[mime];

    if (!extension) {
      return res.status(400).json({
        message: "Only JPG, PNG, WebP or GIF images are allowed.",
      });
    }

    const buffer = Buffer.from(match[2], "base64");

    if (buffer.length === 0) {
      return res.status(400).json({
        message: "The uploaded image is empty.",
      });
    }

    if (buffer.length > MAX_BYTES) {
      return res.status(400).json({
        message: "Image must be smaller than 5 MB.",
      });
    }

    const uploadDir = path.join(process.cwd(), "uploads");
    await mkdir(uploadDir, { recursive: true });

    const fileName = `${Date.now()}-${randomBytes(6).toString("hex")}${extension}`;
    await writeFile(path.join(uploadDir, fileName), buffer);

    const baseUrl =
      process.env.SERVER_PUBLIC_URL ||
      `${req.protocol}://${req.get("host")}`;

    return res.status(201).json({
      url: `${baseUrl}/uploads/${fileName}`,
    });
  } catch (error) {
    console.error("Image upload error:", error);

    return res.status(500).json({
      message: "Unable to upload the image.",
    });
  }
});

export default router;
