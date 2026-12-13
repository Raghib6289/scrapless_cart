const { getDaysRemaining, enrichProductWithExpiry } = require('./expiryService');

const DEFAULT_WEIGHTS = {
  expiryCloseness: 0.4,
  purchaseHistory: 0.3,
  popularity: 0.2,
  discountPercentage: 0.1
};

/**
 * Deterministic candidate filter (Section 7.4).
 * Returns only active, in-stock products expiring between today (0) and thresholdDays.
 */
function getEligibleProducts(products, today = new Date(), thresholdDays = 3) {
  return products.filter((product) => {
    if (product.isActive === false) return false;
    const daysLeft = getDaysRemaining(product.expiryDate, today);
    return product.stock > 0 && daysLeft >= 0 && daysLeft <= thresholdDays;
  });
}

/**
 * Normalize customer purchase counts by product ID and category from past orders.
 */
function buildCustomerAffinityMap(orders = []) {
  const productCounts = new Map();
  const categoryCounts = new Map();

  for (const order of orders) {
    if (order.status === 'CANCELLED') continue;
    for (const item of order.items || []) {
      const pid = String(item.productId);
      const qty = Number(item.qty || 1);
      productCounts.set(pid, (productCounts.get(pid) || 0) + qty);
      if (item.category) {
        const catKey = item.category.toLowerCase();
        categoryCounts.set(catKey, (categoryCounts.get(catKey) || 0) + qty);
      }
    }
  }

  return { productCounts, categoryCounts };
}

/**
 * Score and rank eligible near-expiry products using normalized weights:
 * 40% expiry closeness, 30% customer purchase history, 20% popularity, 10% discount.
 */
function rankEligibleProducts(
  eligibleProducts,
  userOrders = [],
  { today = new Date(), thresholdDays = 3, weights = DEFAULT_WEIGHTS } = {}
) {
  const enriched = eligibleProducts.map((p) =>
    enrichProductWithExpiry(p, today, thresholdDays)
  );

  if (enriched.length === 0) return [];

  const { productCounts, categoryCounts } = buildCustomerAffinityMap(userOrders);

  const rawHistoryScores = enriched.map((p) => {
    const pid = String(p._id || p.id);
    const directHits = productCounts.get(pid) || 0;
    const categoryHits = categoryCounts.get((p.category || '').toLowerCase()) || 0;
    return directHits * 2 + categoryHits;
  });

  const maxHistory = Math.max(...rawHistoryScores, 0);
  const maxPopularity = Math.max(...enriched.map((p) => Number(p.popularity || 0)), 0);

  const scored = enriched.map((product, idx) => {
    const expiryCloseness = Math.max(
      0,
      Math.min(1, (thresholdDays - product.daysRemaining + 1) / (thresholdDays + 1))
    );
    const purchaseHistory = maxHistory > 0 ? rawHistoryScores[idx] / maxHistory : 0;
    const popularity = maxPopularity > 0 ? Number(product.popularity || 0) / maxPopularity : 0;
    const discountPercentage =
      product.price > 0 && product.effectivePrice < product.price
        ? (product.price - product.effectivePrice) / product.price
        : 0;

    const weighted =
      expiryCloseness * (weights.expiryCloseness ?? DEFAULT_WEIGHTS.expiryCloseness) +
      purchaseHistory * (weights.purchaseHistory ?? DEFAULT_WEIGHTS.purchaseHistory) +
      popularity * (weights.popularity ?? DEFAULT_WEIGHTS.popularity) +
      discountPercentage * (weights.discountPercentage ?? DEFAULT_WEIGHTS.discountPercentage);

    return {
      product,
      score: Math.round(weighted * 100),
      scoreBreakdown: {
        expiryCloseness: Math.round(expiryCloseness * 100),
        purchaseHistory: Math.round(purchaseHistory * 100),
        popularity: Math.round(popularity * 100),
        discountPercentage: Math.round(discountPercentage * 100)
      }
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

module.exports = {
  DEFAULT_WEIGHTS,
  getEligibleProducts,
  rankEligibleProducts
};
