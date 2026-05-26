import { body, validationResult } from "express-validator";

// ─── Product Validation Rules ──────────────────
export const validateProduct = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ min: 3, max: 100 }).withMessage("Title must be 3-100 characters"),

  body("price")
    .notEmpty().withMessage("Price is required")
    .isFloat({ min: 0.01 }).withMessage("Price must be greater than 0"),

  body("category")
    .trim()
    .notEmpty().withMessage("Category is required")
    .isIn(["electronics", "clothing", "accessories", "jewelery"])
    .withMessage("Invalid category"),

  body("description")
    .trim()
    .notEmpty().withMessage("Description is required")
    .isLength({ min: 10, max: 1000 }).withMessage("Description must be 10-1000 characters"),

  body("stock")
    .notEmpty().withMessage("Stock is required")
    .isInt({ min: 0 }).withMessage("Stock must be a non-negative integer"),

  // Image is optional (للـ update)
  body("image")
    .optional()
    .isURL().withMessage("Image must be a valid URL"),

  handleValidationErrors,
];

// ─── Handle Validation Errors ──────────────────
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({
        field: e.path,
        message: e.msg,
      })),
    });
  }
  next();
}