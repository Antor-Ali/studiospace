
import { Router, Response } from "express";
import mongoose from "mongoose";
import Booking from "../models/Booking";
import Studio from "../models/Studio";
import { protect, AuthRequest } from "../middleware/authMiddleware";

const router = Router();

// Get bookings belonging to the logged-in user
router.get("/mine", protect, async (req: AuthRequest, res: Response) => {
  try {
    const bookings = await Booking.find({ userId: req.userId })
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    console.error("Fetch bookings error:", error);
    res.status(500).json({ message: "Failed to load bookings." });
  }
});

// Get booking requests for studios owned by the logged-in host
router.get("/host", protect, async (req: AuthRequest, res: Response) => {
  try {
    const studios = await Studio.find({ ownerId: req.userId }).select("_id");

    const studioIds = studios.map((studio) => studio._id);

    const bookings = await Booking.find({
      studioId: { $in: studioIds },
    }).sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    console.error("Fetch host bookings error:", error);
    res.status(500).json({ message: "Failed to load host bookings." });
  }
});

// Update the status of a booking
router.patch(
  "/:id/status",
  protect,
  async (req: AuthRequest, res: Response) => {
    try {
      const { status } = req.body;

      const allowedStatuses = ["Confirmed", "Cancelled", "Completed"];

      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid booking ID." });
      }

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid booking status." });
      }

      // CONFIRM BOOKING USING A TRANSACTION
      if (status === "Confirmed") {
        const session = await mongoose.startSession();

        let result:
          | "confirmed"
          | "not-found"
          | "forbidden"
          | "not-pending"
          | "conflict" = "not-found";

        try {
          await session.withTransaction(
            async () => {
              result = "not-found";

              const booking = await Booking.findById(req.params.id)
                .session(session);

              if (!booking) {
                result = "not-found";
                return;
              }

              const studio = await Studio.findOne({
                _id: booking.studioId,
                ownerId: req.userId,
              }).session(session);

              if (!studio) {
                result = "forbidden";
                return;
              }

              if (booking.status !== "Pending") {
                result = "not-pending";
                return;
              }

              /*
               * IMPORTANT:
               * Every confirmation for this studio updates the same
               * Studio document. This forces simultaneous transactions
               * to conflict and retry instead of both confirming
               * overlapping bookings.
               */
              const studioLock = await Studio.updateOne(
                {
                  _id: studio._id,
                  ownerId: req.userId,
                },
                {
                  $inc: { bookingVersion: 1 },
                },
                { session }
              );

              if (studioLock.matchedCount !== 1) {
                result = "forbidden";
                return;
              }

              // Check confirmed bookings after acquiring the shared write lock.
              const otherConfirmedBookings = await Booking.find({
                _id: { $ne: booking._id },
                studioId: booking.studioId,
                bookingDate: booking.bookingDate,
                status: "Confirmed",
              }).session(session);

              const hasConflict = otherConfirmedBookings.some((other) => {
                return (
                  booking.startTime < other.endTime &&
                  booking.endTime > other.startTime
                );
              });

              if (hasConflict) {
                result = "conflict";
                return;
              }

              booking.status = "Confirmed";

              await booking.save({ session });

              result = "confirmed";
            },
            {
              readConcern: { level: "snapshot" },
              writeConcern: { w: "majority" },
              readPreference: "primary",
            }
          );
        } finally {
          await session.endSession();
        }

        if (result === "not-found") {
          return res.status(404).json({
            message: "Booking not found.",
          });
        }

        if (result === "forbidden") {
          return res.status(403).json({
            message: "You are not allowed to manage this booking.",
          });
        }

        if (result === "not-pending") {
          return res.status(400).json({
            message: "Only pending bookings can be confirmed.",
          });
        }

        if (result === "conflict") {
          return res.status(409).json({
            message: "Another confirmed booking overlaps this time.",
          });
        }

        const updatedBooking = await Booking.findById(req.params.id);

        return res.json({
          message: "Booking confirmed successfully.",
          booking: updatedBooking,
        });
      }

      // Handle cancellation and completion
      const booking = await Booking.findById(req.params.id);

      if (!booking) {
        return res.status(404).json({
          message: "Booking not found.",
        });
      }

      const studio = await Studio.findOne({
        _id: booking.studioId,
        ownerId: req.userId,
      });

      if (!studio) {
        return res.status(403).json({
          message: "You are not allowed to manage this booking.",
        });
      }

      if (status === "Completed") {
        if (booking.status !== "Confirmed") {
          return res.status(400).json({
            message: "Only confirmed bookings can be completed.",
          });
        }
      } else if (status === "Cancelled") {
        if (
          booking.status !== "Pending" &&
          booking.status !== "Confirmed"
        ) {
          return res.status(400).json({
            message: "This booking can no longer be cancelled.",
          });
        }
      }

      booking.status = status;
      await booking.save();

      return res.json({
        message: `Booking ${status.toLowerCase()} successfully.`,
        booking,
      });
    } catch (error) {
      console.error("Update booking status error:", error);

      res.status(500).json({
        message: "Failed to update booking status.",
      });
    }
  }
);

// Create a booking request
router.post("/", protect, async (req: AuthRequest, res: Response) => {
  try {
    const {
      studioId,
      bookingDate,
      startTime,
      endTime,
    } = req.body;

    if (
      !studioId ||
      !mongoose.isValidObjectId(studioId) ||
      !bookingDate ||
      !startTime ||
      !endTime
    ) {
      return res.status(400).json({
        message: "Please provide a valid studio, date, start time, and end time.",
      });
    }

    // Validate date and time formats
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime)
    ) {
      return res.status(400).json({
        message: "Invalid date or time format.",
      });
    }

    const today = new Date().toISOString().slice(0, 10);

    if (bookingDate < today) {
      return res.status(400).json({
        message: "You cannot book a date in the past.",
      });
    }

    if (endTime <= startTime) {
      return res.status(400).json({
        message: "End time must be later than start time.",
      });
    }

    const studio = await Studio.findById(studioId);

    if (!studio) {
      return res.status(404).json({
        message: "Studio not found.",
      });
    }

    // A host cannot book their own studio.
    if (String(studio.ownerId) === String(req.userId)) {
      return res.status(403).json({
        message: "You cannot book your own studio.",
      });
    }

    // Check for overlapping confirmed bookings.
    const confirmedBookings = await Booking.find({
      studioId,
      bookingDate,
      status: "Confirmed",
    });

    const hasConflict = confirmedBookings.some((booking) => {
      return (
        startTime < booking.endTime &&
        endTime > booking.startTime
      );
    });

    if (hasConflict) {
      return res.status(409).json({
        message: "This studio already has a confirmed booking during that time.",
      });
    }

    const totalHours =
      (new Date(`1970-01-01T${endTime}:00`).getTime() -
        new Date(`1970-01-01T${startTime}:00`).getTime()) /
      (1000 * 60 * 60);

    const hourlyRate = Number(studio.hourlyRate);

    const booking = await Booking.create({
      studioId: studio._id,
      userId: req.userId,
      studioTitle: studio.title,
      studioImage: studio.imageUrl,
      bookingDate,
      startTime,
      endTime,
      totalHours,
      hourlyRate,
      totalPrice: totalHours * hourlyRate,
      securityDeposit: studio.securityDeposit || 0,
      status: "Pending",
    });

    return res.status(201).json({
      message: "Booking request submitted successfully.",
      booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    res.status(500).json({
      message: "Failed to create booking.",
    });
  }
});

// Cancel a pending booking owned by the logged-in user
router.patch(
  "/:id/cancel",
  protect,
  async (req: AuthRequest, res: Response) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          message: "Invalid booking ID.",
        });
      }

      const booking = await Booking.findOne({
        _id: req.params.id,
        userId: req.userId,
      });

      if (!booking) {
        return res.status(404).json({
          message: "Booking not found.",
        });
      }

      if (booking.status !== "Pending") {
        return res.status(400).json({
          message: "Only pending bookings can be cancelled.",
        });
      }

      booking.status = "Cancelled";
      await booking.save();

      return res.json({
        message: "Booking cancelled successfully.",
        booking,
      });
    } catch (error) {
      console.error("Cancel booking error:", error);

      res.status(500).json({
        message: "Failed to cancel booking.",
      });
    }
  }
);

export default router;
