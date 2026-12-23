import { Router } from "express";
import {
  getPublicAssessments,
  getPublicTrainingVideos,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/videos", getPublicTrainingVideos);
router.get("/assessments", getPublicAssessments);

export default router;
