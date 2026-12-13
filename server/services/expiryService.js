const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Convert a Date or ISO date string into UTC midnight timestamp
 * so date-only expiry checks are deterministic across timezones.
 */
function toUtcDayTimestamp(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date value: ${value}`);
  }
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/**
 * Calculate whole calendar days remaining until expiryDate relative to today.
 * Returns negative values when already expired, 0 when expiring today.
 */
function getDaysRemaining(expiryDate, today = new Date()) {
  const expiryDay = toUtcDayTimestamp(expiryDate);
  const currentDay = toUtcDayTimestamp(today);
  return Math.round((expiryDay - currentDay) / MS_PER_DAY);
}

/**
 * Deterministic near-expiry classification rule (Section 6.5 & 7.2).
 */
function getExpiryStatus(product, today = new Date(), thresholdDays = 3) {
  const daysRemaining = getDaysRemaining(product.expiryDate, today);

  if (daysRemaining < 0) {
    return 'EXPIRED';
  }
  if (product.stock > 0 && daysRemaining <= thresholdDays) {
    return 'NEAR_EXPIRY';
  }
  return 'NORMAL';
}

/**
 * Return plain product object enriched with computed expiry & pricing fields.
 */
function enrichProductWithExpiry(productDoc, today = new Date(), thresholdDays = 3) {
  const product = typeof productDoc.toObject === 'function'
    ? productDoc.toObject()
    : { ...productDoc };

  const daysRemaining = getDaysRemaining(product.expiryDate, today);
  const expiryStatus = getExpiryStatus(product, today, thresholdDays);
  const effectivePrice =
    product.offerPrice !== null &&
    product.offerPrice !== undefined &&
    product.offerPrice < product.price
      ? product.offerPrice
      : product.price;
  const discountPercent =
    product.price > 0 && effectivePrice < product.price
      ? Math.round(((product.price - effectivePrice) / product.price) * 100)
      : 0;

  return {
    ...product,
    daysRemaining,
    expiryStatus,
    effectivePrice,
    discountPercent
  };
}

module.exports = {
  getDaysRemaining,
  getExpiryStatus,
  enrichProductWithExpiry
};
