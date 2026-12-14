import { Router } from "express";
import { getRecommendations } from "../controllers/recController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/:userId", protect, getRecommendations);

export default router;
