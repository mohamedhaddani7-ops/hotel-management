import express from "express";
import { getCurrentUser, signup } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// POST /api/auth/signup
router.post("/signup", signup);

// GET /api/auth/me
router.get("/me", protect, getCurrentUser);

export default router;
