import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { createError } from "./errorHandler.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    // دعم header + cookies
    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(createError("Access denied — no token", 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return next(createError("User not found", 404));
    }

    req.user = user;
    next();
  } catch (error) {
    return next(createError("Invalid or expired token", 401));
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return next(createError("Access denied — admins only", 403));
  }
  next();
};