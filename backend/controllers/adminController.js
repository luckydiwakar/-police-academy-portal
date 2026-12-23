import User from "../models/User.js";
import TrainingVideoItem from "../models/TrainingVideoItem.js";
import Assessment from "../models/Assessment.js";
import AssessmentResult from "../models/AssessmentResult.js";
import AssessmentHistory from "../models/AssessmentHistory.js";
import FirSubmission from "../models/FirSubmission.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";
import { attachAuthCookie, normalizeGender } from "../utils/authHelpers.js";
import {
  DEFAULT_FIR_QUIZ,
  DEFAULT_SOC_CASE1_ASSESSMENT,
} from "../utils/defaultAssessments.js";
import { deleteUploadedVideoFileIfUnused } from "../middleware/uploadVideoMiddleware.js";
import { validatePasswordStrength } from "../utils/passwordPolicy.js";

const ALLOWED_QUESTION_TYPES = new Set([
  "mcq",
  "descriptive",
  "interactive",
  "bns-input",
  "choice",
  "free_text",
  "panchanama",
  "scene_marking",
  "rough_sketch",
  "collection_table",
  "sub_questions",
  "seizure_memo_review",
  "body_marking",
  "inquest_form",
  "dialogue",
  "letter_of_advice",
]);

function sanitizeAssessmentOptions(rawOptions) {
  if (!Array.isArray(rawOptions)) return [];
  const result = [];
  for (const item of rawOptions) {
    if (item && typeof item === "object") {
      const label = String(item.label ?? item.value ?? "").trim();
      const value = String(item.value ?? item.label ?? "").trim();
      const hint = String(item.hint ?? "").trim();
      if (label || value) {
        result.push({
          value: value || label,
          label: label || value,
          hint,
        });
      }
    } else {
      const str = String(item || "").trim();
      if (str) {
        result.push(str);
      }
    }
  }
  return result;
}

function sanitizeIdealPoints(rawPoints) {
  if (!Array.isArray(rawPoints)) return [];
  return rawPoints
    .filter((pt) => pt && String(pt.text || "").trim())
    .map((pt, idx) => ({
      id: String(pt.id || `pt_${idx + 1}`).trim(),
      critical: Boolean(pt.critical),
      text: String(pt.text).trim(),
      ...(Array.isArray(pt.groups) && pt.groups.length > 0
        ? {
            groups: pt.groups
              .map((g) =>
                Array.isArray(g)
                  ? g.map((term) => String(term || "").trim()).filter(Boolean)
                  : []
              )
              .filter((g) => g.length > 0),
          }
        : {}),
    }));
}

function sanitizeSubQuestions(rawSubs) {
  if (!Array.isArray(rawSubs)) return [];
  return rawSubs
    .filter((sq) => sq && String(sq.prompt || "").trim())
    .map((sq, idx) => ({
      key: String(sq.key || String.fromCharCode(97 + idx)).trim(),
      prompt: String(sq.prompt).trim(),
      critical: Boolean(sq.critical),
      ideal: String(sq.ideal || "").trim(),
      ...(Array.isArray(sq.groups) && sq.groups.length > 0
        ? {
            groups: sq.groups
              .map((g) =>
                Array.isArray(g)
                  ? g.map((term) => String(term || "").trim()).filter(Boolean)
                  : []
              )
              .filter((g) => g.length > 0),
          }
        : {}),
    }));
}

function sanitizeAssessmentQuestions(questions) {
  if (!Array.isArray(questions)) return [];
  const usedIds = new Set();
  return questions
    .filter((q) => q && String(q.prompt || "").trim())
    .map((q, idx) => {
      let qId = String(q.questionId || `Q${idx + 1}`).trim();
      if (usedIds.has(qId)) {
        qId = `${qId}_${idx + 1}`;
      }
      usedIds.add(qId);

      const rawType = String(q.questionType || "mcq").trim();
      const questionType = ALLOWED_QUESTION_TYPES.has(rawType) ? rawType : "mcq";

      return {
        questionId: qId,
        number: idx + 1,
        label: String(q.label || `Q${idx + 1}`).trim(),
        stageId: Number(q.stageId) || 1,
        stageName: String(q.stageName || "Assessment Stage").trim(),
        title: String(q.title || "").trim(),
        prompt: String(q.prompt).trim(),
        probationerSees: String(q.probationerSees || "").trim(),
        dataCarriedForward: String(q.dataCarriedForward || "").trim(),
        noteOnScreen: String(q.noteOnScreen || "").trim(),
        placeholder: String(q.placeholder || "Type your answer...").trim(),
        questionType,
        options: sanitizeAssessmentOptions(q.options),
        correctAnswer: String(q.correctAnswer || "").trim(),
        idealPoints: sanitizeIdealPoints(q.idealPoints),
        subQuestions: sanitizeSubQuestions(q.subQuestions),
        marks: Math.max(1, Number(q.marks) || 1),
      };
    });
}

function toSlug(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// POST /api/admin/login
export const adminLogin = asyncHandler(async (req, res) => {
  const { identifier, username, userId, email, password } = req.body;
  const resolvedId = String(identifier || username || userId || email || "")
    .trim()
    .toLowerCase();

  if (!resolvedId || typeof password !== "string" || !password) {
    return res.status(400).json({
      success: false,
      message: "Admin User ID (or Email) and password are required.",
    });
  }

  const user = await User.findOne({
    $or: [{ email: resolvedId }, { username: resolvedId }],
  }).select("+password +failedLoginAttempts +lockUntil");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid Admin credentials.",
    });
  }

  if (user.isAccountLocked()) {
    const mins = user.getLockRemainingMinutes();
    return res.status(423).json({
      success: false,
      message: `Admin account temporarily locked due to multiple failed login attempts. Try again in ${mins} minute(s).`,
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    await user.recordFailedLogin();
    if (user.isAccountLocked()) {
      const mins = user.getLockRemainingMinutes();
      return res.status(423).json({
        success: false,
        message: `Too many failed attempts. Account locked for ${mins} minute(s).`,
      });
    }
    return res.status(401).json({
      success: false,
      message: "Invalid Admin credentials.",
    });
  }

  if (user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied: Administrator privileges required.",
    });
  }

  await user.resetLoginSecurity();

  const token = generateToken(user);
  attachAuthCookie(res, token, "admin");

  res.status(200).json({
    success: true,
    message: "Admin login successful.",
    token,
    user: user.toSafeObject(),
  });
});

// GET /api/admin/overview
export const getAdminOverview = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalAdmins,
    totalVideos,
    activeVideos,
    totalAssessments,
    totalResults,
    passedResults,
    totalFirs,
    recentResults,
    recentFirs,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    User.countDocuments({ role: "admin" }),
    TrainingVideoItem.countDocuments(),
    TrainingVideoItem.countDocuments({ isActive: true }),
    Assessment.countDocuments(),
    AssessmentResult.countDocuments(),
    AssessmentResult.countDocuments({ passed: true }),
    FirSubmission.countDocuments(),
    AssessmentResult.find()
      .populate("user", "fullName email designation")
      .sort({ submittedAt: -1 })
      .limit(10)
      .lean(),
    FirSubmission.find()
      .populate("user", "fullName email designation")
      .sort({ registeredAt: -1 })
      .limit(10)
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalAdmins,
      totalAccounts: totalUsers + totalAdmins,
      totalVideos,
      activeVideos,
      totalAssessments,
      totalResults,
      passedResults,
      passRate:
        totalResults > 0 ? Math.round((passedResults / totalResults) * 100) : 0,
      totalFirs,
    },
    recentResults,
    recentFirs,
  });
});

// GET /api/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const [users, resultAgg, firAgg] = await Promise.all([
    User.find().sort({ createdAt: -1 }).lean(),
    AssessmentResult.aggregate([
      {
        $group: {
          _id: "$user",
          attemptCount: { $sum: 1 },
          passedCount: { $sum: { $cond: ["$passed", 1, 0] } },
          avgPercentage: { $avg: "$percentage" },
          bestPercentage: { $max: "$percentage" },
        },
      },
    ]),
    FirSubmission.aggregate([
      {
        $group: {
          _id: "$user",
          firCount: { $sum: 1 },
        },
      },
    ]),
  ]);

  const resultMap = new Map(resultAgg.map((r) => [String(r._id), r]));
  const firMap = new Map(firAgg.map((f) => [String(f._id), f.firCount]));

  const enriched = users.map((u) => {
    const r = resultMap.get(String(u._id));
    return {
      id: u._id,
      username: u.username || null,
      fullName: u.fullName,
      designation: u.designation,
      mobileNumber: u.mobileNumber,
      email: u.email,
      gender: u.gender,
      role: u.role,
      createdAt: u.createdAt,
      metrics: {
        attemptCount: r?.attemptCount || 0,
        passedCount: r?.passedCount || 0,
        avgPercentage: r ? Math.round(r.avgPercentage || 0) : 0,
        bestPercentage: r?.bestPercentage || 0,
        firCount: firMap.get(String(u._id)) || 0,
      },
    };
  });

  res.status(200).json({
    success: true,
    count: enriched.length,
    users: enriched,
  });
});

// GET /api/admin/users/:id
export const getUserDetailsByAdmin = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const [results, history, firs] = await Promise.all([
    AssessmentResult.find({ user: user._id }).sort({ submittedAt: -1 }).lean(),
    AssessmentHistory.find({ user: user._id }).sort({ attemptDate: -1 }).lean(),
    FirSubmission.find({ user: user._id }).sort({ registeredAt: -1 }).lean(),
  ]);

  res.status(200).json({
    success: true,
    user: user.toSafeObject(),
    results,
    history,
    firs,
  });
});

// POST /api/admin/users
export const createUserByAdmin = asyncHandler(async (req, res) => {
  const {
    username,
    fullName,
    designation,
    mobileNumber,
    email,
    gender,
    password,
    role = "user",
  } = req.body;

  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanUsername = username ? String(username).trim().toLowerCase() : undefined;

  if (!fullName?.trim() || !designation?.trim() || !mobileNumber?.trim() || !cleanEmail || !gender || !password) {
    return res.status(400).json({
      success: false,
      message: "Full Name, Designation, Mobile Number, Email ID, Gender, and Password are required.",
    });
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    return res.status(400).json({
      success: false,
      message: passwordError,
    });
  }

  const existing = await User.findOne({
    $or: cleanUsername
      ? [{ email: cleanEmail }, { username: cleanUsername }]
      : [{ email: cleanEmail }],
  });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: "An account with this Email ID or User ID already exists.",
    });
  }

  const newUser = await User.create({
    ...(cleanUsername ? { username: cleanUsername } : {}),
    fullName: fullName.trim(),
    designation: designation.trim(),
    mobileNumber: mobileNumber.trim(),
    email: cleanEmail,
    gender: normalizeGender(gender),
    password,
    role: role === "admin" ? "admin" : "user",
  });

  res.status(201).json({
    success: true,
    message: "User account created successfully.",
    user: newUser.toSafeObject(),
  });
});

// PUT /api/admin/users/:id
export const updateUserByAdmin = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const { fullName, designation, mobileNumber, gender, role, username } = req.body;

  if (
    req.params.id === req.user._id.toString() &&
    role !== undefined &&
    role !== "admin"
  ) {
    return res.status(400).json({
      success: false,
      message: "You cannot remove your own admin role while logged in.",
    });
  }

  if (fullName !== undefined) user.fullName = String(fullName).trim();
  if (designation !== undefined) user.designation = String(designation).trim();
  if (mobileNumber !== undefined) user.mobileNumber = String(mobileNumber).trim();
  if (gender !== undefined) user.gender = normalizeGender(gender);
  if (role === "user" || role === "admin") {
    if (user.role !== role) {
      user.role = role;
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    }
  }
  if (username !== undefined) {
    const clean = String(username).trim().toLowerCase();
    if (clean) {
      const conflict = await User.findOne({
        username: clean,
        _id: { $ne: user._id },
      });
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: "This User ID / Username is already assigned to another account.",
        });
      }
      user.username = clean;
    } else {
      user.username = undefined;
    }
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: "User updated successfully.",
    user: user.toSafeObject(),
  });
});

// DELETE /api/admin/users/:id
export const deleteUserByAdmin = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "You cannot delete your own active admin account.",
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  await Promise.all([
    AssessmentResult.deleteMany({ user: user._id }),
    AssessmentHistory.deleteMany({ user: user._id }),
    FirSubmission.deleteMany({ user: user._id }),
    User.deleteOne({ _id: user._id }),
  ]);

  res.status(200).json({
    success: true,
    message: "User account and associated training records deleted.",
  });
});

// TRAINING VIDEOS MANAGEMENT
export const getAllVideos = asyncHandler(async (req, res) => {
  const videos = await TrainingVideoItem.find().sort({ order: 1, createdAt: 1 }).lean();
  res.status(200).json({
    success: true,
    count: videos.length,
    videos,
  });
});

export const getPublicTrainingVideos = asyncHandler(async (req, res) => {
  const videos = await TrainingVideoItem.find({ isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .lean();
  res.status(200).json({
    success: true,
    videos,
  });
});

export const createVideo = asyncHandler(async (req, res) => {
  const {
    moduleSlug,
    title,
    caseStudy = "Murder Investigation",
    videoUrl = "/videos/investigation.mp4",
    durationLabel = "12 mins",
    description = "",
    isActive = true,
    order = 0,
  } = req.body;

  if (!String(title || "").trim()) {
    return res.status(400).json({
      success: false,
      message: "Video title is required.",
    });
  }

  const resolvedSlug = toSlug(moduleSlug || title);
  if (!resolvedSlug) {
    return res.status(400).json({
      success: false,
      message: "Valid module slug or title is required.",
    });
  }

  const existing = await TrainingVideoItem.findOne({ moduleSlug: resolvedSlug });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: `A video with module slug "${resolvedSlug}" already exists.`,
    });
  }

  const video = await TrainingVideoItem.create({
    moduleSlug: resolvedSlug,
    title: String(title).trim(),
    caseStudy: String(caseStudy).trim(),
    videoUrl: String(videoUrl || "/videos/investigation.mp4").trim(),
    durationLabel: String(durationLabel).trim(),
    description: String(description).trim(),
    isActive: Boolean(isActive),
    order: Number(order) || 0,
    updatedBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Training video created.",
    video,
  });
});

export const uploadVideoFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select a video file to upload.",
    });
  }

  const videoUrl = `/uploads/videos/${req.file.filename}`;

  res.status(201).json({
    success: true,
    message: "Video file uploaded successfully.",
    videoUrl,
    fileName: req.file.originalname,
    sizeBytes: req.file.size,
  });
});

export const updateVideo = asyncHandler(async (req, res) => {
  const video = await TrainingVideoItem.findById(req.params.id);
  if (!video) {
    return res.status(404).json({
      success: false,
      message: "Training video not found.",
    });
  }

  const previousVideoUrl = video.videoUrl;

  const {
    title,
    caseStudy,
    videoUrl,
    durationLabel,
    description,
    isActive,
    order,
  } = req.body;

  if (title !== undefined) video.title = String(title).trim();
  if (caseStudy !== undefined) video.caseStudy = String(caseStudy).trim();
  if (videoUrl !== undefined) video.videoUrl = String(videoUrl).trim();
  if (durationLabel !== undefined) video.durationLabel = String(durationLabel).trim();
  if (description !== undefined) video.description = String(description).trim();
  if (isActive !== undefined) video.isActive = Boolean(isActive);
  if (order !== undefined) video.order = Number(order) || 0;
  video.updatedBy = req.user._id;

  await video.save();

  if (previousVideoUrl && previousVideoUrl !== video.videoUrl) {
    await deleteUploadedVideoFileIfUnused(
      previousVideoUrl,
      TrainingVideoItem,
      video._id
    );
  }

  res.status(200).json({
    success: true,
    message: "Training video updated.",
    video,
  });
});

export const deleteVideo = asyncHandler(async (req, res) => {
  const video = await TrainingVideoItem.findByIdAndDelete(req.params.id);
  if (!video) {
    return res.status(404).json({
      success: false,
      message: "Training video not found.",
    });
  }

  if (video.videoUrl) {
    await deleteUploadedVideoFileIfUnused(video.videoUrl, TrainingVideoItem);
  }

  res.status(200).json({
    success: true,
    message: "Training video deleted.",
  });
});

// QUIZ / ASSESSMENTS MANAGEMENT
export const getAllAssessments = asyncHandler(async (req, res) => {
  const assessments = await Assessment.find()
    .sort({ isBuiltInFirQuiz: -1, isBuiltInCase1: -1, createdAt: 1 })
    .lean();
  res.status(200).json({
    success: true,
    count: assessments.length,
    assessments,
  });
});

export const getPublicAssessments = asyncHandler(async (req, res) => {
  const assessments = await Assessment.find({ status: "published" })
    .sort({ isBuiltInFirQuiz: -1, isBuiltInCase1: -1, createdAt: 1 })
    .lean();
  res.status(200).json({
    success: true,
    assessments,
  });
});

export const createAssessment = asyncHandler(async (req, res) => {
  const {
    slug,
    assessmentName,
    moduleCategory = "Murder Investigation",
    description = "",
    durationMinutes = 30,
    totalMarks = 10,
    passingPercentage = 60,
    status = "published",
    questions = [],
  } = req.body;

  if (!String(assessmentName || "").trim()) {
    return res.status(400).json({
      success: false,
      message: "Assessment name is required.",
    });
  }

  const resolvedSlug = toSlug(slug || `${assessmentName}-${Date.now()}`);
  const existing = await Assessment.findOne({ slug: resolvedSlug });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: "An assessment with this slug already exists.",
    });
  }

  const cleanQuestions = sanitizeAssessmentQuestions(questions);

  const assessment = await Assessment.create({
    slug: resolvedSlug,
    quizKind: "custom",
    schemaVersion: 2,
    assessmentName: String(assessmentName).trim(),
    moduleCategory: String(moduleCategory).trim(),
    description: String(description).trim(),
    durationMinutes: Number(durationMinutes) || 30,
    totalMarks: Number(totalMarks) || cleanQuestions.length || 10,
    passingPercentage: Number(passingPercentage) || 60,
    status: ["published", "draft", "archived"].includes(status) ? status : "published",
    questions: cleanQuestions,
    updatedBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Quiz assessment created.",
    assessment,
  });
});

export const updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await Assessment.findById(req.params.id);
  if (!assessment) {
    return res.status(404).json({
      success: false,
      message: "Assessment not found.",
    });
  }

  const {
    assessmentName,
    moduleCategory,
    description,
    durationMinutes,
    totalMarks,
    passingPercentage,
    status,
    questions,
  } = req.body;

  if (assessmentName !== undefined) assessment.assessmentName = String(assessmentName).trim();
  if (moduleCategory !== undefined) assessment.moduleCategory = String(moduleCategory).trim();
  if (description !== undefined) assessment.description = String(description).trim();
  if (durationMinutes !== undefined) assessment.durationMinutes = Number(durationMinutes) || 30;
  if (totalMarks !== undefined) assessment.totalMarks = Number(totalMarks) || 10;
  if (passingPercentage !== undefined) assessment.passingPercentage = Number(passingPercentage) || 60;
  if (["published", "draft", "archived"].includes(status)) assessment.status = status;

  if (Array.isArray(questions)) {
    const cleanQuestions = sanitizeAssessmentQuestions(questions);
    if (cleanQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one question with non-empty question text is required.",
      });
    }
    assessment.questions = cleanQuestions;
  }

  assessment.schemaVersion = 2;
  assessment.updatedBy = req.user._id;
  await assessment.save();

  res.status(200).json({
    success: true,
    message: "Quiz assessment updated.",
    assessment,
  });
});

export const resetAssessment = asyncHandler(async (req, res) => {
  const assessment = await Assessment.findById(req.params.id);
  if (!assessment) {
    return res.status(404).json({
      success: false,
      message: "Assessment not found.",
    });
  }

  let template = null;
  if (assessment.isBuiltInFirQuiz || assessment.slug === "fir-pre-quiz") {
    template = DEFAULT_FIR_QUIZ;
  } else if (assessment.isBuiltInCase1 || assessment.slug === "murder-soc-case-1") {
    template = DEFAULT_SOC_CASE1_ASSESSMENT;
  }

  if (!template) {
    return res.status(400).json({
      success: false,
      message: "Only built-in FIR and SOC Case 1 assessments can be reset to defaults.",
    });
  }

  assessment.assessmentName = template.assessmentName;
  assessment.moduleCategory = template.moduleCategory;
  assessment.description = template.description;
  assessment.durationMinutes = template.durationMinutes;
  assessment.totalMarks = template.totalMarks;
  assessment.passingPercentage = template.passingPercentage;
  assessment.status = template.status;
  assessment.quizKind = template.quizKind;
  assessment.isBuiltInFirQuiz = template.isBuiltInFirQuiz;
  assessment.isBuiltInCase1 = template.isBuiltInCase1;
  assessment.schemaVersion = 2;
  assessment.questions = template.questions;
  assessment.updatedBy = req.user._id;

  await assessment.save();

  res.status(200).json({
    success: true,
    message: `"${assessment.assessmentName}" restored to default questions.`,
    assessment,
  });
});

export const deleteAssessment = asyncHandler(async (req, res) => {
  const assessment = await Assessment.findById(req.params.id);
  if (!assessment) {
    return res.status(404).json({
      success: false,
      message: "Assessment not found.",
    });
  }

  if (assessment.isBuiltInFirQuiz || assessment.isBuiltInCase1) {
    return res.status(400).json({
      success: false,
      message:
        "Built-in FIR and SOC quizzes cannot be deleted. You can edit their questions or reset them to defaults.",
    });
  }

  await Assessment.deleteOne({ _id: assessment._id });

  res.status(200).json({
    success: true,
    message: "Quiz assessment deleted.",
  });
});

// ALL RESULTS & FIR SUBMISSIONS
export const getAllResults = asyncHandler(async (req, res) => {
  const results = await AssessmentResult.find()
    .populate("user", "fullName email designation mobileNumber")
    .sort({ submittedAt: -1 })
    .limit(100)
    .lean();

  res.status(200).json({
    success: true,
    count: results.length,
    results,
  });
});

export const getAllFirs = asyncHandler(async (req, res) => {
  const firs = await FirSubmission.find()
    .populate("user", "fullName email designation")
    .sort({ registeredAt: -1 })
    .limit(100)
    .lean();

  res.status(200).json({
    success: true,
    count: firs.length,
    firs,
  });
});
