import { env } from "../config/env.js";
import { getWeightedRecommendations } from "../services/recommendationService.js";

export async function getRecommendations(req, res, next) {
  try {
    const requestedUserId = req.params.userId;
    const effectiveUserId =
      requestedUserId === "me" && req.user ? req.user._id.toString() : requestedUserId;

    const recommendations = await getWeightedRecommendations(
      effectiveUserId,
      env.nearExpiryThresholdDays
    );

    return res.json({
      recommendations,
      thresholdDays: env.nearExpiryThresholdDays,
      weights: {
        expiryCloseness: 0.4,
        purchaseHistory: 0.3,
        popularity: 0.2,
        discount: 0.1,
      },
    });
  } catch (err) {
    next(err);
  }
}
