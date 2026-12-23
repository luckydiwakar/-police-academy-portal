import { Router } from "express";
import {
  getLoggedInUser,
  loginUser,
  logoutAllSessions,
  logoutUser,
  registerUser,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  authLoginRateLimiter,
  authRegisterRateLimiter,
} from "../middleware/rateLimitMiddleware.js";

const router = Router();

router.post("/register", authRegisterRateLimiter, registerUser);
router.post("/signup", authRegisterRateLimiter, registerUser);
router.post("/login", authLoginRateLimiter, loginUser);
router.post("/logout", logoutUser);
router.post("/logout-all", protect, logoutAllSessions);
router.get("/me", protect, getLoggedInUser);

export default router;
