import { rateLimit } from "express-rate-limit";

// ─── General API Rate Limiter ──────────────────
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,        // 1 دقيقة
  max: 100,                   // 100 request
  message: { 
    success: false, 
    message: "Too many requests, please try again later." 
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Auth Rate Limiter (Login/Register) ────────
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 دقيقة
  max: 5,                      // 5 محاولات
  message: { 
    success: false, 
    message: "Too many authentication attempts, please try again after 15 minutes." 
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // ✅ يحسب الـ failed requests فقط
});

// ─── Forgot Password Rate Limiter ──────────────
export const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,   // ساعة
  max: 3,                      // 3 محاولات
  message: { 
    success: false, 
    message: "Too many password reset attempts, please try again after 1 hour." 
  },
  standardHeaders: true,
  legacyHeaders: false,
});