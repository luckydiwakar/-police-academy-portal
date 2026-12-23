import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken, {
  getJwtSecret,
  JWT_VERIFY_OPTIONS,
} from "../utils/generateToken.js";
import {
  attachAuthCookie,
  clearAuthCookie,
  normalizeGender,
} from "../utils/authHelpers.js";
import { extractRequestToken } from "../middleware/authMiddleware.js";
import { validatePasswordStrength } from "../utils/passwordPolicy.js";

// POST /api/auth/register or /api/auth/signup
export const registerUser = asyncHandler(async (req, res) => {
  const {
    fullName,
    designation,
    mobileNumber,
    email,
    emailId,
    gender,
    password,
  } = req.body;

  const resolvedEmail = String(email || emailId || "")
    .trim()
    .toLowerCase();

  if (
    !fullName?.trim() ||
    !designation?.trim() ||
    !mobileNumber?.trim() ||
    !resolvedEmail ||
    !gender ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message:
        "All fields are required: Full Name, Designation, Mobile Number, Email ID, Gender, and Password.",
    });
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    return res.status(400).json({
      success: false,
      message: passwordError,
    });
  }

  const existingUser = await User.findOne({ email: resolvedEmail });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "An account with this Email ID is already registered.",
    });
  }

  const user = await User.create({
    fullName: fullName.trim(),
    designation: designation.trim(),
    mobileNumber: mobileNumber.trim(),
    email: resolvedEmail,
    gender: normalizeGender(gender),
    password,
    role: "user",
    lastLoginAt: new Date(),
  });

  const token = generateToken(user);
  attachAuthCookie(res, token, user.role);

  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    token,
    user: user.toSafeObject(),
  });
});

// POST /api/auth/login
export const loginUser = asyncHandler(async (req, res) => {
  const { email, emailId, password } = req.body;
  const resolvedEmail = String(email || emailId || "")
    .trim()
    .toLowerCase();

  if (!resolvedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({
      success: false,
      message: "Email ID and password are required.",
    });
  }

  const user = await User.findOne({ email: resolvedEmail }).select(
    "+password +failedLoginAttempts +lockUntil"
  );
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid Email ID or password.",
    });
  }

  if (user.isAccountLocked()) {
    const mins = user.getLockRemainingMinutes();
    return res.status(423).json({
      success: false,
      message: `Account temporarily locked due to multiple failed login attempts. Try again in ${mins} minute(s).`,
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    await user.recordFailedLogin();
    if (user.isAccountLocked()) {
      const mins = user.getLockRemainingMinutes();
      return res.status(423).json({
        success: false,
        message: `Too many failed login attempts. Account locked for ${mins} minute(s).`,
      });
    }
    return res.status(401).json({
      success: false,
      message: "Invalid Email ID or password.",
    });
  }

  await user.resetLoginSecurity();

  const token = generateToken(user);
  attachAuthCookie(res, token, user.role);

  res.status(200).json({
    success: true,
    message: "Login successful.",
    token,
    user: user.toSafeObject(),
  });
});

// POST /api/auth/logout
export const logoutUser = asyncHandler(async (req, res) => {
  const token = extractRequestToken(req);

  if (token) {
    try {
      const decoded = jwt.verify(token, getJwtSecret(), JWT_VERIFY_OPTIONS);
      if (decoded?.id) {
        await User.updateOne(
          { _id: decoded.id },
          { $inc: { tokenVersion: 1 } }
        );
      }
    } catch {
      // Expired or invalid token still clears cookie cleanly
    }
  }

  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

// POST /api/auth/logout-all
export const logoutAllSessions = asyncHandler(async (req, res) => {
  req.user.tokenVersion = (req.user.tokenVersion ?? 0) + 1;
  await req.user.save();
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: "Signed out of all active sessions.",
  });
});

// GET /api/auth/me
export const getLoggedInUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
});
