
import { Router, Request, Response } from "express";
import Newsletter from "../models/Newsletter";

const router = Router();

// Subscribe to newsletter
router.post("/subscribe", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    const existingSubscriber = await Newsletter.findOne({
      email: normalizedEmail,
    });

    if (existingSubscriber) {
      return res.status(409).json({
        message: "This email is already subscribed.",
      });
    }

    await Newsletter.create({
      email: normalizedEmail,
    });

    return res.status(201).json({
      message: "Successfully subscribed to the newsletter!",
    });
  } catch (error) {
    console.error("Newsletter subscription error:", error);

    return res.status(500).json({
      message: "Unable to subscribe right now. Please try again later.",
    });
  }
});

export default router;
