import { Router } from "express";
import {
  changePassword,
  getUserDashboard,
  getUserProfile,
  saveFirSubmission,
  updateUserProfile,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/profile", getUserProfile);
router.put("/profile", updateUserProfile);
router.put("/password", changePassword);
router.put("/change-password", changePassword);
router.get("/dashboard", getUserDashboard);
router.post("/firs", saveFirSubmission);

export default router;
