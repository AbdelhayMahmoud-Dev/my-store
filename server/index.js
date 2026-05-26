import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import connectCloudinary from "./config/cloudinary.js";

import errorHandler from "./middleware/errorHandler.js";
import notFound from "./middleware/notFound.js";
import sanitize from "./middleware/sanitize.js";
import { generalLimiter } from "./config/limiters.js";

import healthRoute from "./routes/healthRoute.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";

const app = express();

// ─── Security Headers ──────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

// ─── CORS (Flexible for Production) ────────────
const allowedOrigins = [process.env.CLIENT_URL];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// ─── Rate Limiting ─────────────────────────────
app.use(generalLimiter);

// ─── Body Parsing ──────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ─── Cookies ───────────────────────────────────
app.use(cookieParser());

// ─── XSS Protection ────────────────────────────
app.use(sanitize);

// ─── Logging ───────────────────────────────────
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// ─── Routes ────────────────────────────────────
app.use("/api/health", healthRoute);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

// ─── Error Handling ────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Server Startup (SAFE) ─────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();
    await connectCloudinary();

    app.listen(PORT, () => {
      console.log(
        `🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`
      );
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

// ─── Graceful Shutdown ─────────────────────────
process.on("SIGINT", () => {
  console.log("🛑 Server shutting down...");
  process.exit(0);
});