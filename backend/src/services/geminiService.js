import { env } from "../config/env.js";
import { getGeminiClient } from "../config/gemini.js";

const GEMINI_TIMEOUT_MS = 5000;

/**
 * Generate short, friendly promotional notes for pre-filtered near-expiry items.
 * Receives ONLY sanitized product attributes and customer first name (zero PII / DB access).
 */
export async function generateRecommendationCopy(topProducts, userFirstName) {
  if (!topProducts.length) return [];

  const fallback = topProducts.map((p) => ({
    productId: p._id.toString(),
    message: `Save ${p.expiryMeta.appliedDiscount}% on ${p.name} — fresh and ready for use within ${
      p.expiryMeta.daysRemaining + 1
    } day(s)!`,
    source: "fallback",
  }));

  const ai = getGeminiClient();
  if (!ai) {
    return fallback;
  }

  try {
    const sanitizedCandidates = topProducts.map((p) => ({
      productId: p._id.toString(),
      name: p.name,
      category: p.category,
      daysRemaining: p.expiryMeta.daysRemaining,
      discountPercent: p.expiryMeta.appliedDiscount,
      offerPrice: p.expiryMeta.effectivePrice,
    }));

    const prompt = `
You are an assistant for SCRAPLESS-CART, a sustainable e-commerce store.
Write a friendly, 1-sentence promotional note (max 18 words) for each product below for customer "${
      userFirstName || "Shopper"
    }".
Mention the discount and urgency politely without sounding alarmist.
Return ONLY a JSON array of objects with keys: "productId" and "message".
Products: ${JSON.stringify(sanitizedCandidates)}
`.trim();

    const response = await Promise.race([
      ai.models.generateContent({
        model: env.geminiModel,
        contents: prompt,
        config: { responseMimeType: "application/json" },
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gemini request timed out")), GEMINI_TIMEOUT_MS)
      ),
    ]);

    const parsed = JSON.parse(response.text);
    if (!Array.isArray(parsed)) {
      return fallback;
    }

    const messageMap = new Map(
      parsed
        .filter((item) => item && item.productId && typeof item.message === "string")
        .map((item) => [String(item.productId), item.message.trim()])
    );

    return topProducts.map((p, index) => {
      const id = p._id.toString();
      const aiMsg = messageMap.get(id);
      if (aiMsg) {
        return { productId: id, message: aiMsg, source: "gemini" };
      }
      return fallback[index];
    });
  } catch (err) {
    console.error("Gemini fallback triggered:", err.message);
    return fallback;
  }
}
