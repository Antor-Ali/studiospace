
import { Router, Response } from "express";
import mongoose from "mongoose";
import Wishlist from "../models/Wishlist";
import { protect, AuthRequest } from "../middleware/authMiddleware";

const router = Router();

// Get the logged-in user's saved studios
router.get("/", protect, async (req: AuthRequest, res: Response) => {
  try {
    const entries = await Wishlist.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select("studioId");

    res.json({
      studioIds: entries.map((entry) => entry.studioId.toString()),
    });
  } catch (error) {
    console.error("Load wishlist error:", error);
    res.status(500).json({ message: "Unable to load your saved studios." });
  }
});

// Toggle a studio in/out of the wishlist
router.post(
  "/:studioId",
  protect,
  async (req: AuthRequest, res: Response) => {
    try {
      const studioId = String(req.params.studioId || "");

      if (!mongoose.Types.ObjectId.isValid(studioId)) {
        return res.status(400).json({ message: "Invalid studio ID." });
      }

      const objectId = new mongoose.Types.ObjectId(studioId);

      const existing = await Wishlist.findOneAndDelete({
        userId: req.userId,
        studioId: objectId,
      });

      if (existing) {
        return res.json({ saved: false, message: "Removed from your wishlist." });
      }

      await Wishlist.create({ userId: req.userId, studioId: objectId });

      return res.status(201).json({
        saved: true,
        message: "Saved to your wishlist.",
      });
    } catch (error) {
      console.error("Toggle wishlist error:", error);
      res.status(500).json({ message: "Unable to update your wishlist." });
    }
  }
);

export default router;
