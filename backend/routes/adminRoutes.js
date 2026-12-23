import { Router } from "express";
import {
  adminLogin,
  createAssessment,
  createUserByAdmin,
  createVideo,
  deleteAssessment,
  deleteUserByAdmin,
  deleteVideo,
  getAdminOverview,
  getAllAssessments,
  getAllFirs,
  getAllResults,
  getAllUsers,
  getAllVideos,
  getUserDetailsByAdmin,
  resetAssessment,
  updateAssessment,
  updateUserByAdmin,
  updateVideo,
  uploadVideoFile,
} from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { uploadVideoSingle } from "../middleware/uploadVideoMiddleware.js";
import { authLoginRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();

// Separate admin authentication endpoint (strictly enforces role === "admin")
router.post("/login", authLoginRateLimiter, adminLogin);

// Protected Admin-only APIs
router.use(protect, authorize("admin"));

router.get("/overview", getAdminOverview);

router.get("/users", getAllUsers);
router.post("/users", createUserByAdmin);
router.get("/users/:id", getUserDetailsByAdmin);
router.put("/users/:id", updateUserByAdmin);
router.delete("/users/:id", deleteUserByAdmin);

router.get("/videos", getAllVideos);
router.post("/videos/upload", uploadVideoSingle, uploadVideoFile);
router.post("/videos", createVideo);
router.put("/videos/:id", updateVideo);
router.delete("/videos/:id", deleteVideo);

router.get("/assessments", getAllAssessments);
router.post("/assessments", createAssessment);
router.put("/assessments/:id", updateAssessment);
router.post("/assessments/:id/reset", resetAssessment);
router.delete("/assessments/:id", deleteAssessment);

router.get("/results", getAllResults);
router.get("/firs", getAllFirs);

export default router;
