
import { Router, Request } from "express";
import mongoose from "mongoose";
import Studio from "../models/Studio";
import User from "../models/User";
import { protect, AuthRequest } from "../middleware/authMiddleware";

const router = Router();

interface StudioParams {
  id: string;
}

const MAX_GALLERY_IMAGES = 10;
const MAX_URL_LENGTH = 2048;

const allowedFields = [
  "title",
  "category",
  "hourlyRate",
  "securityDeposit",
  "maxCapacity",
  "location",
  "imageUrl",
  "images",
  "amenities",
  "overview",
];

const isValidImageUrl = (value: unknown): value is string => {
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.length > MAX_URL_LENGTH
  ) {
    return false;
  }

  try {
    const url = new URL(value.trim());

    return (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

const normalizeImages = (
  value: unknown
): string[] | null => {
  if (value === undefined) {
    return [];
  }

  if (
    !Array.isArray(value) ||
    value.length > MAX_GALLERY_IMAGES
  ) {
    return null;
  }

  const images: string[] = [];

  for (const image of value) {
    if (!isValidImageUrl(image)) {
      return null;
    }

    const cleanUrl = image.trim();

    if (!images.includes(cleanUrl)) {
      images.push(cleanUrl);
    }
  }

  return images;
};

const pickStudioFields = (
  body: Record<string, unknown>,
  creating = false
): {
  data: Record<string, unknown>;
  error?: string;
} => {
  const result: Record<string, unknown> = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  }

  if (creating && !result.imageUrl) {
    return {
      data: {},
      error: "A main studio image is required.",
    };
  }

  if (result.imageUrl !== undefined) {
    if (!isValidImageUrl(result.imageUrl)) {
      return {
        data: {},
        error: "Please provide a valid main image URL.",
      };
    }

    result.imageUrl = (result.imageUrl as string).trim();
  }

  if (result.images !== undefined) {
    const images = normalizeImages(result.images);

    if (images === null) {
      return {
        data: {},
        error: `Gallery must contain valid image URLs only, with a maximum of ${MAX_GALLERY_IMAGES} images.`,
      };
    }

    result.images = images;
  }

  if (result.amenities !== undefined) {
    if (
      !Array.isArray(result.amenities) ||
      !result.amenities.every(
        (item) => typeof item === "string"
      )
    ) {
      return {
        data: {},
        error: "Amenities must be a list of text values.",
      };
    }

    result.amenities = [
      ...new Set(
        (result.amenities as string[])
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }

  return { data: result };
};

// GET /api/studios
router.get("/", async (req, res) => {
  try {
    // Optional ?limit=6 for the homepage "Featured Studios" section,
    // which requires a MongoDB .limit(6) query.
    const requested = Number.parseInt(String(req.query.limit), 10);
    const limit =
      Number.isFinite(requested) && requested > 0
        ? Math.min(requested, 100)
        : 100;

    const studios = await Studio.find()
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.status(200).json({ studios });
  } catch (error) {
    console.error("Load studios error:", error);

    return res.status(500).json({
      message: "Unable to load studios.",
    });
  }
});

// GET /api/studios/mine
router.get("/mine", protect, async (req: AuthRequest, res) => {
  try {
    const studios = await Studio.find({
      ownerId: req.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ studios });
  } catch (error) {
    console.error("Load own studios error:", error);

    return res.status(500).json({
      message: "Unable to load your listings.",
    });
  }
});

// GET /api/studios/:id
router.get("/:id", async (req: Request<StudioParams>, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid studio ID.",
      });
    }

    const studio = await Studio.findById(id);

    if (!studio) {
      return res.status(404).json({
        message: "Studio not found.",
      });
    }

    return res.status(200).json({ studio });
  } catch (error) {
    console.error("Load studio error:", error);

    return res.status(500).json({
      message: "Unable to load studio.",
    });
  }
});

// POST /api/studios
router.post("/", protect, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(401).json({
        message: "User account not found.",
      });
    }

    const { data, error } = pickStudioFields(
      req.body,
      true
    );

    if (error) {
      return res.status(400).json({ message: error });
    }

    const studio = await Studio.create({
      ...data,
      ownerId: user._id,
      ownerName: user.name,
      ownerEmail: user.email,
    });

    return res.status(201).json({
      message: "Studio created successfully.",
      studio,
    });
  } catch (error) {
    console.error("Create studio error:", error);

    return res.status(400).json({
      message: "Unable to create studio. Check the submitted information.",
    });
  }
});

// PUT /api/studios/:id
router.put(
  "/:id",
  protect,
  async (req: Request<StudioParams> & AuthRequest, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid studio ID.",
        });
      }

      const { data, error } = pickStudioFields(req.body);

      if (error) {
        return res.status(400).json({ message: error });
      }

      const studio = await Studio.findOne({
        _id: id,
        ownerId: req.userId,
      });

      if (!studio) {
        return res.status(404).json({
          message: "Studio not found or you do not own this listing.",
        });
      }

      Object.assign(studio, data);

      await studio.save();

      return res.status(200).json({
        message: "Studio updated successfully.",
        studio,
      });
    } catch (error) {
      console.error("Update studio error:", error);

      return res.status(400).json({
        message: "Unable to update studio.",
      });
    }
  }
);

// DELETE /api/studios/:id
router.delete(
  "/:id",
  protect,
  async (req: Request<StudioParams> & AuthRequest, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid studio ID.",
        });
      }

      const studio = await Studio.findOneAndDelete({
        _id: id,
        ownerId: req.userId,
      });

      if (!studio) {
        return res.status(404).json({
          message: "Studio not found or you do not own this listing.",
        });
      }

      return res.status(200).json({
        message: "Studio deleted successfully.",
      });
    } catch (error) {
      console.error("Delete studio error:", error);

      return res.status(500).json({
        message: "Unable to delete studio.",
      });
    }
  }
);

export default router;
