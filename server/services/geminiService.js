/**
 * Generates short customer-facing recommendation messages ONLY from pre-filtered
 * candidate products. Never determines expiry eligibility or safety rules.
 */

function buildFallbackMessage(candidate) {
  const daysText =
    candidate.daysRemaining === 0
      ? 'expires today'
      : candidate.daysRemaining === 1
        ? 'expires tomorrow'
        : `expires in ${candidate.daysRemaining} days`;

  const savingsText =
    candidate.discountPercent > 0
      ? `Save ${candidate.discountPercent}% (₹${candidate.effectivePrice} vs ₹${candidate.price})`
      : `Available at ₹${candidate.effectivePrice}`;

  const historyHint =
    candidate.scoreBreakdown?.purchaseHistory > 0
      ? 'Matches your recent pantry picks'
      : 'Popular smart-rescue choice';

  return `${historyHint}: ${candidate.name} ${daysText} with ${candidate.stock} left in stock. ${savingsText}!`;
}

async function generateRecommendationMessages(rankedCandidates) {
  if (!rankedCandidates || rankedCandidates.length === 0) {
    return [];
  }

  // Send only anonymized, pre-filtered candidate fields (no user PII or full DB)
  const sanitizedPayload = rankedCandidates.slice(0, 6).map((item) => ({
    id: String(item.product._id || item.product.id),
    name: item.product.name,
    category: item.product.category,
    unit: item.product.unit,
    price: item.product.price,
    offerPrice: item.product.effectivePrice,
    discountPercent: item.product.discountPercent,
    daysRemaining: item.product.daysRemaining,
    stock: item.product.stock,
    score: item.score,
    matchesPurchaseHistory: (item.scoreBreakdown?.purchaseHistory || 0) > 0
  }));

  const apiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim();
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (apiKey) {
    try {
      const prompt = [
        'You are writing concise promotional copy for SCRAPLESS-CART, an anti-food-waste grocery store.',
        'All products below are ALREADY verified in-stock and safe to sell by the backend.',
        'For each product id, write 1 friendly sentence (max 24 words) explaining why this near-expiry offer is great value.',
        'Never invent prices, discounts, or dates different from the JSON.',
        'Return strictly valid JSON array: [{"id":"...","message":"..."}].',
        `Candidates: ${JSON.stringify(sanitizedPayload)}`
      ].join('\n');

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: 'application/json'
            }
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          const messageMap = new Map(
            parsed
              .filter((entry) => entry && entry.id && entry.message)
              .map((entry) => [String(entry.id), String(entry.message)])
          );

          return rankedCandidates.map((item) => {
            const pid = String(item.product._id || item.product.id);
            const aiMsg = messageMap.get(pid);
            return {
              ...item,
              message: aiMsg || buildFallbackMessage({ ...item.product, scoreBreakdown: item.scoreBreakdown }),
              source: aiMsg ? 'gemini' : 'fallback'
            };
          });
        }
      }
    } catch (err) {
      console.warn('Gemini recommendation fallback activated:', err.message);
    }
  }

  return rankedCandidates.map((item) => ({
    ...item,
    message: buildFallbackMessage({ ...item.product, scoreBreakdown: item.scoreBreakdown }),
    source: 'fallback'
  }));
}

module.exports = {
  buildFallbackMessage,
  generateRecommendationMessages
};
