import { env } from "../config/env.js";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Deterministic freshness & shelf-life evaluation normalized to UTC midnight.
 * Never delegates safety filtering to an LLM and always exposes freshness-first
 * labels and non-alarmist visual tones to the client.
 */
export function evaluateProductExpiry(product, thresholdDays = env.nearExpiryThresholdDays) {
  const now = new Date();
  const todayUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  const exp = new Date(product.expiryDate);
  const expiryUTC = Date.UTC(exp.getUTCFullYear(), exp.getUTCMonth(), exp.getUTCDate());

  const daysRemaining = Math.floor((expiryUTC - todayUTC) / MS_PER_DAY);

  if (daysRemaining < 0) {
    return {
      status: "EXPIRED",
      daysRemaining,
      isSellable: false,
      appliedDiscount: 0,
      effectivePrice: null,
      freshnessBadge: "Off-Shelf",
      freshnessTagline: "Batch archived from storefront",
      tone: "slate",
      isFlashDeal: false,
    };
  }

  const baseDiscount = Number(product.discountPercent) || 0;

  if (product.stock <= 0) {
    const outPrice =
      baseDiscount > 0
        ? Number((product.price * (1 - baseDiscount / 100)).toFixed(2))
        : product.price;
    return {
      status: "OUT_OF_STOCK",
      daysRemaining,
      isSellable: false,
      appliedDiscount: baseDiscount,
      effectivePrice: outPrice,
      freshnessBadge: "Restocking Soon",
      freshnessTagline: "Fresh batch arriving shortly",
      tone: "slate",
      isFlashDeal: false,
    };
  }

  if (daysRemaining <= thresholdDays) {
    const appliedDiscount = Math.max(baseDiscount, 20);
    const effectivePrice = Number((product.price * (1 - appliedDiscount / 100)).toFixed(2));
    return {
      status: "NEAR_EXPIRY",
      daysRemaining,
      isSellable: true,
      appliedDiscount,
      effectivePrice,
      freshnessBadge: daysRemaining === 0 ? "Fresh Pick Today" : "Fresh Flash Deal",
      freshnessTagline: "Peak freshness at flash savings",
      tone: "amber",
      isFlashDeal: true,
    };
  }

  const effectivePrice =
    baseDiscount > 0
      ? Number((product.price * (1 - baseDiscount / 100)).toFixed(2))
      : product.price;

  return {
    status: "NORMAL",
    daysRemaining,
    isSellable: true,
    appliedDiscount: baseDiscount,
    effectivePrice,
    freshnessBadge: "Peak Freshness",
    freshnessTagline: "Handpicked farm-fresh quality",
    tone: "emerald",
    isFlashDeal: false,
  };
}

/**
 * Serialize a Mongoose product document (or lean object) with computed expiryMeta.
 */
export function attachExpiryMeta(product, thresholdDays = env.nearExpiryThresholdDays) {
  const plain = typeof product.toObject === "function" ? product.toObject() : { ...product };
  return {
    ...plain,
    expiryMeta: evaluateProductExpiry(plain, thresholdDays),
  };
}
