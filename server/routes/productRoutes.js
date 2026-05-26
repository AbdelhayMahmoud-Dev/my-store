import express from "express";
import {
  getAllProducts,
  getProductById,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { validateProduct } from "../middleware/productValidation.js";
import { generalLimiter } from "../config/limiters.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// ─── Public Routes ─────────────────────────────
router.get("/", generalLimiter, getAllProducts);
router.get("/categories", generalLimiter, getCategories);
router.get("/:id", generalLimiter, getProductById);

// ─── Admin Routes ──────────────────────────────


router.post(
  "/",
  protect,
  adminOnly,
  validateProduct,
  upload.single("image"),
  createProduct
);

router.put(
  "/:id",
  protect,
  adminOnly,
  validateProduct,
  upload.single("image"),
  updateProduct
);

router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;