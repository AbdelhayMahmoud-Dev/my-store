import mongoose from "mongoose";
import Product from "../models/Product.js";

import {
  getCache,
  setCache,
  deleteCache,
  deleteCacheByPattern,
} from "../middleware/cache.js";

import { CACHE_KEYS, CACHE_TTL } from "../utils/cacheKeys.js";

import {
  buildFilterQuery,
  buildSortQuery,
  buildPagination,
  buildPaginationResponse,
  generateCacheKey,
} from "../utils/queryHelpers.js";

import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/uploadToCloudinary.js";

import { sendSuccess } from "../utils/response.js";
import { createError } from "../middleware/errorHandler.js";

// ─── Get All Products ──────────────────────────
export const getAllProducts = async (req, res, next) => {
  try {
    const cacheKey = generateCacheKey(CACHE_KEYS.PRODUCTS_ALL, req.query);

    const cached = await getCache(cacheKey);
    if (cached) {
      return sendSuccess(res, cached, "Fetched from cache");
    }

    const filter = buildFilterQuery(req.query);
    const sort = buildSortQuery(req.query.sort);
    const { skip, limit, currentPage } = buildPagination(
      req.query.page,
      req.query.limit
    );

    const [products, total] = await Promise.all([
      Product.find(filter).select("-__v").sort(sort).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    const pagination = buildPaginationResponse(total, currentPage, limit);

    const data = {
      count: products.length,
      data: products,
      pagination,
    };

    await setCache(cacheKey, data, CACHE_TTL.PRODUCTS_ALL);

    sendSuccess(res, data, "Fetched from database");
  } catch (error) {
    next(error);
  }
};

// ─── Get Product by ID ─────────────────────────
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createError("Invalid product ID", 400));
    }

    const cacheKey = CACHE_KEYS.PRODUCT_BY_ID(id);

    const cached = await getCache(cacheKey);
    if (cached) return sendSuccess(res, cached, "Fetched from cache");

    const product = await Product.findById(id).select("-__v");
    if (!product) return next(createError("Product not found", 404));

    await setCache(cacheKey, product, CACHE_TTL.PRODUCT_BY_ID);

    sendSuccess(res, product, "Fetched from database");
  } catch (error) {
    next(error);
  }
};

// ─── Create Product ────────────────────────────
export const createProduct = async (req, res, next) => {
  try {
    let image = req.body.image || "/images/placeholder.jpg";
    let publicId = null;

    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file, "products");
      image = uploaded.url;
      publicId = uploaded.publicId;
    }

    const product = await Product.create({
      ...req.body,
      image,
      cloudinaryPublicId: publicId,
    });

    await deleteCacheByPattern(CACHE_KEYS.PRODUCTS_PREFIX + "*");
    await deleteCache(CACHE_KEYS.CATEGORIES_ALL);

    sendSuccess(res, product, "Product created", 201);
  } catch (error) {
    next(error);
  }
};

// ─── Update Product ────────────────────────────
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createError("Invalid product ID", 400));
    }

    const product = await Product.findById(id);
    if (!product) return next(createError("Product not found", 404));

    if (req.file) {
      if (product.cloudinaryPublicId) {
        await deleteFromCloudinary(product.cloudinaryPublicId);
      }

      const uploaded = await uploadToCloudinary(req.file, "products");
      req.body.image = uploaded.url;
      req.body.cloudinaryPublicId = uploaded.publicId;
    }

    const updated = await Product.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    await deleteCacheByPattern(CACHE_KEYS.PRODUCTS_PREFIX + "*");
    await deleteCache(CACHE_KEYS.PRODUCT_BY_ID(id));
    await deleteCache(CACHE_KEYS.CATEGORIES_ALL);

    sendSuccess(res, updated, "Product updated");
  } catch (error) {
    next(error);
  }
};

// ─── Delete Product ────────────────────────────
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createError("Invalid product ID", 400));
    }

    const product = await Product.findById(id);
    if (!product) return next(createError("Product not found", 404));

    if (product.cloudinaryPublicId) {
      await deleteFromCloudinary(product.cloudinaryPublicId);
    }

    await Product.findByIdAndDelete(id);

    await deleteCacheByPattern(CACHE_KEYS.PRODUCTS_PREFIX + "*");
    await deleteCache(CACHE_KEYS.PRODUCT_BY_ID(id));
    await deleteCache(CACHE_KEYS.CATEGORIES_ALL);

    sendSuccess(res, null, "Product deleted");
  } catch (error) {
    next(error);
  }
};