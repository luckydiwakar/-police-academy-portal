import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";
import {
  attachAuthCookie,
  clearAuthCookie,
  normalizeGender,
} from "../utils/authHelpers.js";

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
  });

  const token = generateToken(user);
  attachAuthCookie(res, token);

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

  if (!resolvedEmail || !password) {
    return res.status(400).json({
      success: false,
      message: "Email ID and password are required.",
    });
  }

  const user = await User.findOne({ email: resolvedEmail }).select("+password");
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid Email ID or password.",
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid Email ID or password.",
    });
  }

  const token = generateToken(user);
  attachAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: "Login successful.",
    token,
    user: user.toSafeObject(),
  });
});

// POST /api/auth/logout
export const logoutUser = asyncHandler(async (req, res) => {
  if (req.user) {
    req.user.tokenVersion = (req.user.tokenVersion ?? 0) + 1;
    await req.user.save();
  }

  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

// GET /api/auth/me
export const getLoggedInUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
});
