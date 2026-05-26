import rateLimit from "express-rate-limit";

const handler = (req, res) => {
  res.status(429).json({
    success: false,
    message: "Too many requests, please try again later.",
  });
};

export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  handler,
});