import express from "express";
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRegister, validateLogin } from "../middleware/validate.js";
import { authLimiter } from "../config/limiters.js";

const router = express.Router();

// ─── Public Routes ─────────────────────────────
router.post("/register", authLimiter, validateRegister, register);
router.post("/login", authLimiter, validateLogin, login);
router.post("/logout", logout);
router.post("/refresh", refreshToken);

// ─── Protected Routes ──────────────────────────
router.get("/me", protect, getMe);

export default router;