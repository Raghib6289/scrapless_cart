import mongoose from "mongoose";
import { env } from "../config/env.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { RecommendationLog } from "../models/RecommendationLog.js";
import { User } from "../models/User.js";
import { evaluateProductExpiry } from "./expiryService.js";
import { generateRecommendationCopy } from "./geminiService.js";

const CACHE_WINDOW_MS = 6 * 60 * 60 * 1000;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Compute top 3 weighted near-expiry product recommendations for a user:
 *  - 40% Expiry Closeness
 *  - 30% Purchase History Match
 *  - 20% Product Popularity
 *  - 10% Discount Percentage
 */
export async function getWeightedRecommendations(userId, thresholdDays = env.nearExpiryThresholdDays) {
  const now = new Date();
  const todayUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const windowEndUTC = todayUTC + (thresholdDays + 1) * MS_PER_DAY;

  const candidates = await Product.find({
    isActive: true,
    stock: { $gt: 0 },
    expiryDate: {
      $gte: new Date(todayUTC),
      $lt: new Date(windowEndUTC),
    },
  }).lean();

  if (!candidates.length) {
    return [];
  }

  const maxSalesRow = await Product.findOne({ isActive: true })
    .sort({ salesCount: -1 })
    .select("salesCount")
    .lean();
  const maxSalesCount = maxSalesRow?.salesCount || 0;

  let userFirstName = "Shopper";
  const orderedCategories = new Set();
  const isValidObjectId = userId && userId !== "guest" && mongoose.Types.ObjectId.isValid(userId);
  const cacheUserKey = isValidObjectId ? String(userId) : "guest";

  if (isValidObjectId) {
    const [userDoc, pastOrders] = await Promise.all([
      User.findById(userId).select("name").lean(),
      Order.find({ userId }).select("items").populate("items.productId", "category").lean(),
    ]);

    if (userDoc?.name) {
      userFirstName = userDoc.name.split(" ")[0];
    }

    for (const order of pastOrders) {
      for (const item of order.items || []) {
        const cat = item.category || item.productId?.category;
        if (cat) orderedCategories.add(cat);
      }
    }
  }

  const scored = candidates
    .map((product) => {
      const expiryMeta = evaluateProductExpiry(product, thresholdDays);
      if (!expiryMeta.isSellable || expiryMeta.status !== "NEAR_EXPIRY") {
        return null;
      }

      const expiryScore = Number(
        Math.max(0, 1 - expiryMeta.daysRemaining / (thresholdDays + 1)).toFixed(4)
      );
      const historyScore = orderedCategories.has(product.category) ? 1.0 : 0.2;
      const popularityScore =
        maxSalesCount > 0 ? Number((product.salesCount / maxSalesCount).toFixed(4)) : 0;
      const discountScore = Number((expiryMeta.appliedDiscount / 100).toFixed(4));

      const totalScore = Number(
        (
          0.4 * expiryScore +
          0.3 * historyScore +
          0.2 * popularityScore +
          0.1 * discountScore
        ).toFixed(4)
      );

      return {
        ...product,
        expiryMeta,
        scoreBreakdown: {
          expiryScore,
          historyScore,
          popularityScore,
          discountScore,
          historyMatched: orderedCategories.has(product.category),
        },
        totalScore,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 3);

  if (!scored.length) {
    return [];
  }

  // Check 6-hour RecommendationLog cache per (userId, productId)
  const sixHoursAgo = new Date(Date.now() - CACHE_WINDOW_MS);
  const cachedLogs = await RecommendationLog.find({
    userId: cacheUserKey,
    productId: { $in: scored.map((p) => p._id) },
    createdAt: { $gte: sixHoursAgo },
  })
    .sort({ createdAt: -1 })
    .lean();

  const cachedMap = new Map();
  for (const log of cachedLogs) {
    const key = log.productId.toString();
    const hasLegacyExpiryCopy = /\b(expir\w*|day\(s\)|days?\s*left)\b/i.test(log.aiMessage || "");
    if (!cachedMap.has(key) && !hasLegacyExpiryCopy && log.flashHeadline) {
      cachedMap.set(key, log);
    }
  }

  const uncachedProducts = scored.filter((p) => !cachedMap.has(p._id.toString()));
  const generatedCopyMap = new Map();

  if (uncachedProducts.length > 0) {
    const generatedList = await generateRecommendationCopy(uncachedProducts, userFirstName);
    const logsToInsert = [];

    for (const entry of generatedList) {
      generatedCopyMap.set(entry.productId, entry);
      const matched = uncachedProducts.find((p) => p._id.toString() === entry.productId);
      if (matched && entry.source === "gemini") {
        logsToInsert.push({
          userId: cacheUserKey,
          productId: matched._id,
          score: matched.totalScore,
          aiMessage: entry.message,
          flashHeadline: entry.headline,
          flashTag: entry.tag,
          createdAt: new Date(),
        });
      }
    }

    if (logsToInsert.length > 0) {
      await RecommendationLog.insertMany(logsToInsert).catch((err) =>
        console.warn("Failed to cache RecommendationLog:", err.message)
      );
    }
  }

  return scored.map((product) => {
    const id = product._id.toString();
    const cached = cachedMap.get(id);
    if (cached) {
      return {
        ...product,
        flashHeadline: cached.flashHeadline || "Daily Fresh Flash",
        flashTag: cached.flashTag || "Peak Freshness",
        aiMessage: cached.aiMessage,
        messageSource: "cache",
      };
    }
    const generated = generatedCopyMap.get(id);
    return {
      ...product,
      flashHeadline: generated?.headline || "Daily Fresh Flash",
      flashTag: generated?.tag || "Peak Freshness",
      aiMessage:
        generated?.message ||
        `Freshly picked ${product.name} with ${product.expiryMeta.appliedDiscount}% flash savings today.`,
      messageSource: generated?.source || "fallback",
    };
  });
}
