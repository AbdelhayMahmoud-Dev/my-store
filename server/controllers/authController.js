import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

import {
  generateAccessToken,
  generateRefreshToken,
  setRefreshTokenCookie,
} from "../utils/generateTokens.js";

import { sendSuccess } from "../utils/response.js";
import { createError } from "../middleware/errorHandler.js";

// ─── Register ──────────────────────────────────
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return next(createError("Email already in use", 400));

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    setRefreshTokenCookie(res, refreshToken);

    sendSuccess(res, {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      accessToken,
    }, "Registration successful", 201);
  } catch (error) {
    next(error);
  }
};

// ─── Login ─────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) return next(createError("Invalid email or password", 401));

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return next(createError("Invalid email or password", 401));

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    setRefreshTokenCookie(res, refreshToken);

    sendSuccess(res, {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      accessToken,
    }, "Login successful");
  } catch (error) {
    next(error);
  }
};

// ─── Logout ────────────────────────────────────
export const logout = (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  sendSuccess(res, null, "Logged out successfully");
};

// ─── Refresh Token (FIXED) ─────────────────────
export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return next(createError("No refresh token", 401));

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) return next(createError("User not found", 404));

    const accessToken = generateAccessToken(user._id, user.role);

    sendSuccess(res, { accessToken }, "Token refreshed");
  } catch (error) {
    return next(createError("Invalid refresh token", 401));
  }
};

// ─── Get Me ────────────────────────────────────
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return next(createError("User not found", 404));

    sendSuccess(res, {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};