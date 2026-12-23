import { Router } from "express";
import {
  changePassword,
  getUserDashboard,
  getUserProfile,
  saveFirSubmission,
  updateUserProfile,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { passwordChangeRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();

router.use(protect);

router.get("/profile", getUserProfile);
router.put("/profile", updateUserProfile);
router.put("/password", passwordChangeRateLimiter, changePassword);
router.put("/change-password", passwordChangeRateLimiter, changePassword);
router.get("/dashboard", getUserDashboard);
router.post("/firs", saveFirSubmission);

export default router;
