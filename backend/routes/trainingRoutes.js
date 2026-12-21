import { Router } from "express";
import {
  getPublicAssessments,
  getPublicTrainingVideos,
} from "../controllers/adminController.js";

const router = Router();

router.get("/videos", getPublicTrainingVideos);
router.get("/assessments", getPublicAssessments);

export default router;
