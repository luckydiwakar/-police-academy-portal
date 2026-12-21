import { Router } from "express";
import {
  getMyHistory,
  getMyResults,
  saveAssessmentResult,
} from "../controllers/resultController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.post("/", saveAssessmentResult);
router.get("/my", getMyResults);
router.get("/history", getMyHistory);

export default router;
