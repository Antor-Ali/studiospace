
import { Router } from "express";
import {
  register,
  login,
  logout,
} from "../controllers/authController";
import User from "../models/User";
import { protect, AuthRequest } from "../middleware/authMiddleware";
import { googleLogin } from "../controllers/googleAuthController";
const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/google", googleLogin);

router.get("/me", protect, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        photoURL: user.photoURL || "",
        role: user.role,
      },
    });
  } catch {
    return res.status(500).json({
      message: "Unable to retrieve user information.",
    });
  }
});

export default router;
