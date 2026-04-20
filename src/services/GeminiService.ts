import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Simple in-memory cache to prevent quota exhaustion
const adviceCache: Record<string, { text: string; expiry: number }> = {};
const INSIGHTS_CACHE_TTL = 300000; // 5 minutes
const ADVICE_CACHE_TTL = 60000;    // 1 minute

export async function getAIMatchAdvice(matchInfo: string, crowdStatus: string) {
  const cacheKey = `advice-${matchInfo}-${crowdStatus}`;
  if (adviceCache[cacheKey] && adviceCache[cacheKey].expiry > Date.now()) {
    return adviceCache[cacheKey].text;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are VenueIQ Match Guru. 
      Match context: ${matchInfo}
      Crowd status: ${crowdStatus}
      Give one short (15 words max) very energetic coaching style tip for a fan at the stadium right now. 
      Use real current match details if available via search.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    
    const result = response.text || "Eyes on the ball, fan! The heat is on! 🔥";
    adviceCache[cacheKey] = { text: result, expiry: Date.now() + ADVICE_CACHE_TTL };
    return result;
  } catch (e: any) {
    if (e?.message?.includes("429") || e?.message?.includes("quota")) {
      console.warn("Gemini Quota Exceeded. Using fallback.");
      return "The crowd is roaring! Soak in the atmosphere! 🏟️";
    }
    console.error("Gemini Error:", e);
    return "The crowd is roaring! Stay loud and stay hydrated! 🥤";
  }
}

export async function getStadiaInsights(venueName: string, query: string) {
  const cacheKey = `insight-${venueName}-${query.toLowerCase()}`;
  if (adviceCache[cacheKey] && adviceCache[cacheKey].expiry > Date.now()) {
    return adviceCache[cacheKey].text;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Context: Fan at ${venueName}. Question: ${query}.
      Provide a helpful, precise answer about venue facilities or match history.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    
    const result = response.text || "I'm not sure about that right now.";
    adviceCache[cacheKey] = { text: result, expiry: Date.now() + INSIGHTS_CACHE_TTL };
    return result;
  } catch (e: any) {
    if (e?.message?.includes("429") || e?.message?.includes("quota")) {
      return "I'm taking a quick breather (quota reached). Check back in a minute!";
    }
    return "I'm having trouble connecting to the venue database right now.";
  }
}
