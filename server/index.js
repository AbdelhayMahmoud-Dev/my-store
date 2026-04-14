import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import errorHandler from "./middleware/errorHandler.js";
import notFound from "./middleware/notFound.js";
import sanitize from "./middleware/sanitize.js";
import { generalLimiter } from "./config/limiters.js";
import healthRoute from "./routes/healthRoute.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();
connectDB();

const app = express();

// ─── 1. Security Headers ───────────────────────
app.use(helmet());

// ─── 2. CORS ───────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── 3. General Rate Limiter ───────────────────
app.use(generalLimiter);

// ─── 4. Body Parsing ───────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ─── 5. Cookie Parser ──────────────────────────
app.use(cookieParser());

// ─── 6. XSS Sanitization ───────────────────────
app.use(sanitize);

// ─── 7. Logging (Development) ──────────────────
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ─── Routes ────────────────────────────────────
app.use("/api/health", healthRoute);
app.use("/api/auth", authRoutes);

// ─── Error Handling ────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server ──────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});