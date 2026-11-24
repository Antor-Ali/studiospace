
import { Router, Response } from "express";
import mongoose from "mongoose";
import { Review } from "../models/Review";
import Booking from "../models/Booking";
import Studio from "../models/Studio";
import { protect, AuthRequest } from "../middleware/authMiddleware";
import User from "../models/User";

const router = Router();

// Get reviews for a studio
router.get("/studio/:studioId", async (req, res) => {
  try {
    const { studioId } = req.params;

    if (!mongoose.isValidObjectId(studioId)) {
      return res.status(400).json({
        message: "Invalid studio ID.",
      });
    }

    const reviews = await Review.find({ studioId })
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json({ reviews });
  } catch (error) {
    console.error("Fetch reviews error:", error);

    return res.status(500).json({
      message: "Could not load reviews.",
    });
  }
});

// Add a review for a completed booking
router.post("/", protect, async (req: AuthRequest, res: Response) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID.",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be 1 to 5 stars.",
      });
    }

    if (
      typeof comment !== "string" ||
      !comment.trim() ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        message: "Please enter a review between 1 and 1000 characters.",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      userId: req.userId,
      status: "Completed",
    });

    if (!booking) {
      return res.status(403).json({
        message:
          "Only customers with completed bookings can review a studio.",
      });
    }

    const studio = await Studio.findById(booking.studioId);

    if (!studio) {
      return res.status(404).json({
        message: "Studio not found.",
      });
    }

    const existingReview = await Review.findOne({ bookingId });

    if (existingReview) {
      return res.status(409).json({
        message: "You have already reviewed this booking.",
      });
    }

    const user = await User.findById(req.userId);

    const review = await Review.create({
      studioId: booking.studioId,
      userId: req.userId,
      bookingId,
      userName: user?.name || "Customer",
      rating,
      comment: comment.trim(),
    });

    const reviews = await Review.find({
      studioId: booking.studioId,
    });

    const averageRating =
      reviews.reduce(
        (sum: number, item) => sum + item.rating,
        0
      ) / reviews.length;

    studio.rating = Math.round(averageRating * 10) / 10;

    await studio.save();

    return res.status(201).json({
      message: "Review submitted successfully.",
      review,
      averageRating: studio.rating,
    });
  } catch (error) {
    console.error("Review creation error:", error);

    return res.status(500).json({
      message: "Could not submit review.",
    });
  }
});

export default router;
