import { env } from "../config/env.js";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Deterministic expiry evaluation normalized to UTC midnight.
 * Never delegates expiry safety decisions to an LLM.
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
