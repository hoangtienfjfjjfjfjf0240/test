import { GoogleGenAI, Type } from "@google/genai";

// Initialize with environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const GeminiService = {
  
  /**
   * Uses Gemini 3 Pro Thinking Mode to generate a cohesive color palette
   * based on a complex or abstract user prompt.
   */
  generateThinkingPalette: async (prompt: string): Promise<{ name: string; colors: string[]; reasoning: string }> => {
    try {
      // Using gemini-3-pro-preview with thinkingBudget as requested
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Generate a color palette of exactly 5 hex codes based on this description: "${prompt}". 
                   Ensure the colors have good contrast for vector animation.`,
        config: {
          systemInstruction: "You are an expert motion graphics designer and colorist specializing in Lottie animations. You prioritize visual hierarchy, accessibility, and emotional resonance.",
          thinkingConfig: { 
            thinkingBudget: 32768 // Max budget for gemini-3-pro-preview
          },
          // Do NOT set maxOutputTokens when using thinkingConfig
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "A creative name for the palette" },
              colors: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of 5 hex color codes" 
              },
              reasoning: { type: Type.STRING, description: "Detailed explanation of why these colors work together for animation" }
            },
            required: ["name", "colors", "reasoning"]
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text);
      }
      throw new Error("No response text generated");
    } catch (error) {
      console.error("Gemini Thinking Palette Error:", error);
      throw error;
    }
  },

  /**
   * Uses Gemini 2.5 Flash with Google Search Grounding to find design trends.
   */
  searchDesignTrends: async (query: string): Promise<{ content: string; sources: Array<{title: string, uri: string}> }> => {
    try {
      // Using gemini-2.5-flash with googleSearch tool as requested
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Find the latest design trends and color schemes regarding: "${query}". 
                   Summarize the findings concisely for a professional designer looking for inspiration.`,
        config: {
          tools: [{ googleSearch: {} }],
          // responseMimeType must NOT be set when using googleSearch
        },
      });

      const content = response.text || "No content generated.";
      
      // Extract grounding chunks for citations
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = chunks
        .map((chunk: any) => chunk.web ? { title: chunk.web.title, uri: chunk.web.uri } : null)
        .filter((item: any) => item !== null) as Array<{title: string, uri: string}>;

      return { content, sources };
    } catch (error) {
        console.error("Gemini Search Grounding Error:", error);
        throw error;
    }
  }
};