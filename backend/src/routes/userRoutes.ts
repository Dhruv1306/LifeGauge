import { Router } from "express";
import { getMe, updateWeights, deleteAccount } from "../controllers/authController";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Canonical user profile and settings endpoints
router.get("/profile", requireAuth, getMe);
router.put("/weights", requireAuth, updateWeights);
router.delete("/account", requireAuth, deleteAccount);

export default router;
