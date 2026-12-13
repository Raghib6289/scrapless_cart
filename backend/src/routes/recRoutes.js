import { Router } from "express";
import { getRecommendations } from "../controllers/recController.js";
import { optionalAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/:userId", optionalAuth, getRecommendations);

export default router;
