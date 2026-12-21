import AssessmentResult from "../models/AssessmentResult.js";
import AssessmentHistory from "../models/AssessmentHistory.js";
import asyncHandler from "../utils/asyncHandler.js";

// POST /api/results
export const saveAssessmentResult = asyncHandler(async (req, res) => {
  const {
    moduleSlug = "murder-case-1",
    assessmentName = "SOC Module – Case 1 (Murder Investigation)",
    obtainedMarks,
    totalMarks,
    percentage,
    passed,
    stagesPassed = 0,
    totalStages = 0,
    timeTakenSeconds = 0,
  } = req.body;

  const numericTotal = Number(totalMarks);
  const numericObtained = Number(obtainedMarks);
  const numericPercentage = Number(percentage);

  if (
    !Number.isFinite(numericTotal) ||
    numericTotal < 1 ||
    !Number.isFinite(numericObtained) ||
    numericObtained < 0 ||
    !Number.isFinite(numericPercentage)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid assessment scores (obtainedMarks, totalMarks, percentage) are required.",
    });
  }

  const clampedPercentage = Math.min(100, Math.max(0, Math.round(numericPercentage)));
  const resolvedPassed = Boolean(passed);

  const result = await AssessmentResult.create({
    user: req.user._id,
    moduleSlug: String(moduleSlug || "murder-case-1").trim(),
    assessmentName: String(assessmentName).trim(),
    obtainedMarks: numericObtained,
    totalMarks: numericTotal,
    percentage: clampedPercentage,
    passed: resolvedPassed,
    stagesPassed: Number(stagesPassed) || 0,
    totalStages: Number(totalStages) || 0,
    timeTakenSeconds: Number(timeTakenSeconds) || 0,
  });

  const historyEntry = await AssessmentHistory.create({
    user: req.user._id,
    result: result._id,
    assessmentName: result.assessmentName,
    percentage: result.percentage,
    status: resolvedPassed ? "Passed" : "Needs Review",
    attemptDate: result.submittedAt,
  });

  res.status(201).json({
    success: true,
    message: "Assessment result saved to MongoDB.",
    result,
    history: historyEntry,
  });
});

// GET /api/results/my
export const getMyResults = asyncHandler(async (req, res) => {
  const results = await AssessmentResult.find({ user: req.user._id })
    .sort({ submittedAt: -1 })
    .limit(50)
    .lean();

  res.status(200).json({
    success: true,
    count: results.length,
    results,
  });
});

// GET /api/results/history
export const getMyHistory = asyncHandler(async (req, res) => {
  const history = await AssessmentHistory.find({ user: req.user._id })
    .sort({ attemptDate: -1 })
    .limit(50)
    .lean();

  res.status(200).json({
    success: true,
    count: history.length,
    history,
  });
});
