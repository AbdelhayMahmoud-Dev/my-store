import jwt from "jsonwebtoken";
import crypto from "crypto";

// ─── Access Token ─────────────────────────────
export const generateAccessToken = (userId, role) => {
  return jwt.sign(
    {
      id: userId,
      role,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m",
    }
  );
};

// ─── Refresh Token (Improved) ─────────────────
export const generateRefreshToken = (userId) => {
  return jwt.sign(
    {
      id: userId,
      jti: crypto.randomUUID(), // 🔥 unique token id
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
    }
  );
};

// ─── Cookie Setter ────────────────────────────
export const setRefreshTokenCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};