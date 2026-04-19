import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getAIMatchAdvice(matchInfo: string, crowdStatus: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are VenueIQ Match Guru. 
      Match context: ${matchInfo}
      Crowd status: ${crowdStatus}
      Give one short (15 words max) very energetic coaching style tip for a fan at the stadium right now.`,
    });
    return response.text || "Eyes on the ball, fan! The heat is on! 🔥";
  } catch (e) {
    console.error("Gemini Error:", e);
    return "The crowd is roaring! Stay loud and stay hydrated! 🥤";
  }
}
