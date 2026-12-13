import { GoogleGenAI } from "@google/genai";
import { env } from "./env.js";

let cachedClient = null;

/**
 * Lazily initialize the GoogleGenAI client only when an API key is configured.
 */
export function getGeminiClient() {
  if (!env.geminiApiKey) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return cachedClient;
}
