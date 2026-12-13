const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Recommendation = require('../models/Recommendation');
const { getAppConfig } = require('../services/configService');
const { getEligibleProducts, rankEligibleProducts } = require('../services/recommendationService');
const { generateRecommendationMessages } = require('../services/geminiService');

const router = express.Router();

// GET /api/recommendations/:userId — Deterministic filtering + weighted scoring + optional Gemini text
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const config = await getAppConfig();
    const thresholdDays = config.nearExpiryThresholdDays;
    const today = new Date();

    const allProducts = await Product.find({ isActive: true });
    const eligibleProducts = getEligibleProducts(allProducts, today, thresholdDays);

    let userOrders = [];
    if (userId && userId !== 'guest') {
      try {
        userOrders = await Order.find({ userId });
      } catch {
        userOrders = [];
      }
    }

    const ranked = rankEligibleProducts(eligibleProducts, userOrders, {
      today,
      thresholdDays,
      weights: config.weights
    });

    const withMessages = await generateRecommendationMessages(ranked);

    // Persist Recommendation records when a valid userId is provided
    if (userId && userId !== 'guest' && withMessages.length > 0) {
      try {
        await Recommendation.deleteMany({ userId });
        await Recommendation.insertMany(
          withMessages.map((item) => ({
            userId,
            productId: item.product._id,
            score: item.score,
            scoreBreakdown: item.scoreBreakdown,
            message: item.message,
            source: item.source
          }))
        );
      } catch (persistErr) {
        // Non-fatal if userId is not an ObjectId or persistence fails
        console.warn('Recommendation log skipped:', persistErr.message);
      }
    }

    return res.status(200).json({
      thresholdDays,
      weights: config.weights,
      aiMode: process.env.GEMINI_API_KEY ? 'gemini-enabled' : 'deterministic-fallback',
      recommendations: withMessages
    });
  } catch (error) {
    console.error('Recommendation error:', error);
    return res.status(500).json({ message: 'Unable to compute recommendations.' });
  }
});

module.exports = router;
