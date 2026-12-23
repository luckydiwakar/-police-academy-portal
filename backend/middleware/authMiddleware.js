import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getJwtSecret, JWT_VERIFY_OPTIONS } from "../utils/generateToken.js";

function extractCookieToken(cookieHeader = "") {
  const parts = String(cookieHeader).split(";");
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === "token") {
      try {
        return decodeURIComponent(rest.join("="));
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function extractRequestToken(req) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken && bearerToken.length <= 2048) {
      return bearerToken;
    }
    return null;
  }

  if (typeof req.headers.cookie === "string" && req.headers.cookie) {
    const cookieToken = extractCookieToken(req.headers.cookie);
    if (cookieToken && cookieToken.length <= 2048) {
      return cookieToken;
    }
  }

  return null;
}

export const protect = asyncHandler(async (req, res, next) => {
  const token = extractRequestToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please log in to continue.",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret(), JWT_VERIFY_OPTIONS);
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }

  if (!decoded?.id || typeof decoded.id !== "string") {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token payload.",
    });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User account no longer exists.",
    });
  }

  if ((user.tokenVersion ?? 0) !== (decoded.tokenVersion ?? 0)) {
    return res.status(401).json({
      success: false,
      message: "Session has expired or logged out. Please log in again.",
    });
  }

  if (user.role !== decoded.role) {
    return res.status(401).json({
      success: false,
      message: "Account permissions changed. Please log in again.",
    });
  }

  req.user = user;
  next();
});

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: admin privileges required.",
      });
    }
    next();
  };
}
