import User from "../models/User.js";
import AssessmentResult from "../models/AssessmentResult.js";
import AssessmentHistory from "../models/AssessmentHistory.js";
import FirSubmission from "../models/FirSubmission.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";
import { attachAuthCookie, normalizeGender } from "../utils/authHelpers.js";
import { validatePasswordStrength } from "../utils/passwordPolicy.js";

// GET /api/users/profile
export const getUserProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

// PUT /api/users/profile
export const updateUserProfile = asyncHandler(async (req, res) => {
  const { fullName, designation, mobileNumber, gender } = req.body;

  if (fullName !== undefined) {
    req.user.fullName = String(fullName).trim();
  }
  if (designation !== undefined) {
    req.user.designation = String(designation).trim();
  }
  if (mobileNumber !== undefined) {
    req.user.mobileNumber = String(mobileNumber).trim();
  }
  if (gender !== undefined) {
    req.user.gender = normalizeGender(gender);
  }

  await req.user.save();

  res.status(200).json({
    success: true,
    message: "Profile updated successfully.",
    user: req.user.toSafeObject(),
  });
});

// PUT /api/users/password  |  PUT /api/users/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    !currentPassword ||
    !newPassword
  ) {
    return res.status(400).json({
      success: false,
      message: "Current password and new password are required.",
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      success: false,
      message: "New password must be different from your current password.",
    });
  }

  const passwordError = validatePasswordStrength(newPassword);
  if (passwordError) {
    return res.status(400).json({
      success: false,
      message: passwordError,
    });
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User account not found.",
    });
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Current password is incorrect.",
    });
  }

  user.password = newPassword;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();

  const token = generateToken(user);
  attachAuthCookie(res, token, user.role);

  res.status(200).json({
    success: true,
    message: "Password updated successfully.",
    token,
    user: user.toSafeObject(),
  });
});

// GET /api/users/dashboard
export const getUserDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [results, history, firs] = await Promise.all([
    AssessmentResult.find({ user: userId }).sort({ submittedAt: -1 }).limit(50).lean(),
    AssessmentHistory.find({ user: userId }).sort({ attemptDate: -1 }).limit(50).lean(),
    FirSubmission.find({ user: userId }).sort({ registeredAt: -1 }).limit(50).lean(),
  ]);

  const totalAttempts = results.length;
  const passedAttempts = results.filter((item) => item.passed).length;
  const totalPercent = results.reduce((sum, item) => sum + (item.percentage || 0), 0);
  const averagePercentage =
    totalAttempts > 0 ? Math.round(totalPercent / totalAttempts) : 0;
  const bestPercentage =
    totalAttempts > 0
      ? Math.max(...results.map((item) => item.percentage || 0))
      : 0;
  const latestResult = results[0] || null;

  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
    stats: {
      totalAttempts,
      passedAttempts,
      passRate:
        totalAttempts > 0
          ? Math.round((passedAttempts / totalAttempts) * 100)
          : 0,
      averagePercentage,
      bestPercentage,
      latestPercentage: latestResult ? latestResult.percentage : null,
      latestStatus: latestResult
        ? latestResult.passed
          ? "Passed"
          : "Needs Review"
        : "Not Attempted",
      totalFirs: firs.length,
    },
    results,
    history,
    firs,
  });
});

// POST /api/users/firs
export const saveFirSubmission = asyncHandler(async (req, res) => {
  const {
    firNumber,
    policeStation,
    district,
    complainantName,
    incidentType,
    quizScore,
    status,
    registeredAt,
  } = req.body;

  const cleanFirNumber = String(firNumber || "").trim();
  if (!cleanFirNumber) {
    return res.status(400).json({
      success: false,
      message: "FIR number is required.",
    });
  }

  const parsedDate = registeredAt ? new Date(registeredAt) : new Date();
  const safeRegisteredAt = Number.isNaN(parsedDate.getTime())
    ? new Date()
    : parsedDate;

  const record = await FirSubmission.findOneAndUpdate(
    { user: req.user._id, firNumber: cleanFirNumber },
    {
      $set: {
        policeStation: String(policeStation || "").trim(),
        district: String(district || "").trim(),
        complainantName: String(complainantName || "").trim(),
        incidentType: String(incidentType || "Criminal Investigation").trim(),
        quizScore: String(quizScore || "Verified").trim(),
        status: String(status || "Registered").trim(),
        registeredAt: safeRegisteredAt,
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true }
  );

  res.status(201).json({
    success: true,
    message: "FIR submission recorded on your account.",
    fir: record,
  });
});
