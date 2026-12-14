import { env } from "../config/env.js";
import { getGeminiClient } from "../config/gemini.js";

const GEMINI_TIMEOUT_MS = 15000;

const FALLBACK_HEADLINES = [
  "Morning Kitchen Flash",
  "Desi Pantry Spotlight",
  "Chef's Fresh Pick",
];

const FALLBACK_TAGS = ["Peak Freshness", "Chef's Choice", "Fresh Value"];

function buildFallbackFlashcards(topProducts, userFirstName) {
  const greetingName = userFirstName || "you";
  return topProducts.map((p, index) => {
    const discount = p.expiryMeta.appliedDiscount;
    const headline = FALLBACK_HEADLINES[index % FALLBACK_HEADLINES.length];
    const tag = FALLBACK_TAGS[index % FALLBACK_TAGS.length];
    return {
      productId: p._id.toString(),
      headline,
      tag,
      message: `Handpicked for ${greetingName}: enjoy ${p.name} at peak flavor with ${discount}% off today (₹${p.expiryMeta.effectivePrice.toFixed(
        0
      )}).`,
      source: "fallback",
    };
  });
}

function containsForbiddenExpiryLanguage(text) {
  return /\b(expir\w*|spoil\w*|old|stale|bad|waste|last\s*chance|countdown|days?\s*left)\b/i.test(
    String(text || "")
  );
}

async function callGeminiWithModel(ai, modelName, prompt) {
  return Promise.race([
    ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: { responseMimeType: "application/json" },
    }),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Gemini request timed out")), GEMINI_TIMEOUT_MS)
    ),
  ]);
}

/**
 * Generate creative, freshness-focused sale flashcard copy for curated flash-deal items.
 * Receives ONLY sanitized product attributes and customer first name (zero PII / DB access).
 * Explicitly avoids any mention of expiry, spoilage, or negative urgency.
 */
export async function generateRecommendationCopy(topProducts, userFirstName) {
  if (!topProducts.length) return [];

  const fallback = buildFallbackFlashcards(topProducts, userFirstName);

  const ai = getGeminiClient();
  if (!ai) {
    return fallback;
  }

  try {
    const sanitizedCandidates = topProducts.map((p) => ({
      productId: p._id.toString(),
      name: p.name,
      category: p.category,
      discountPercent: p.expiryMeta.appliedDiscount,
      offerPriceINR: p.expiryMeta.effectivePrice,
      currency: "INR (₹)",
      freshnessStatus: "Peak Freshness Flash Pick",
    }));

    const prompt = `
You are a creative Indian grocery & food-market merchandiser for SCRAPLESS-CART.
Create an upbeat, appetizing "Sale Flashcard" popup offer for each product below tailored for "${
      userFirstName || "Shopper"
    }".
Strict guidelines:
- Celebrate freshness, home-style Indian kitchen pairing/flavor, and the instant ₹ savings.
- If mentioning price, ALWAYS use INR (₹), never dollars ($).
- NEVER mention expiry, expiring, expiration, shelf-life countdowns, days left, going bad, spoilage, waste, or alarmist urgency.
- Return ONLY a JSON array of objects with keys:
  - "productId": exact string ID from input
  - "headline": catchy 2-4 word flashcard title (no emojis)
  - "tag": short 2-word freshness badge (no emojis, e.g. "Chef's Pick", "Peak Freshness")
  - "message": crisp 1-sentence creative offer note (max 18 words, no emojis)
Products: ${JSON.stringify(sanitizedCandidates)}
`.trim();

    let response;
    try {
      response = await callGeminiWithModel(ai, env.geminiModel, prompt);
    } catch (_primaryErr) {
      response = await callGeminiWithModel(ai, env.geminiModel, prompt);
    }

    const parsed = JSON.parse(response.text);
    if (!Array.isArray(parsed)) {
      return fallback;
    }

    const flashcardMap = new Map(
      parsed
        .filter((item) => item && item.productId && typeof item.message === "string")
        .map((item) => [
          String(item.productId),
          {
            headline: typeof item.headline === "string" ? item.headline.trim() : "",
            tag: typeof item.tag === "string" ? item.tag.trim() : "",
            message: item.message.trim(),
          },
        ])
    );

    return topProducts.map((p, index) => {
      const id = p._id.toString();
      const card = flashcardMap.get(id);
      if (
        card &&
        card.message &&
        !containsForbiddenExpiryLanguage(card.message) &&
        !containsForbiddenExpiryLanguage(card.headline) &&
        !containsForbiddenExpiryLanguage(card.tag)
      ) {
        return {
          productId: id,
          headline: card.headline || fallback[index].headline,
          tag: card.tag || fallback[index].tag,
          message: card.message,
          source: "gemini",
        };
      }
      return fallback[index];
    });
  } catch (err) {
    console.error("Gemini fallback triggered:", err.message);
    return fallback;
  }
}
