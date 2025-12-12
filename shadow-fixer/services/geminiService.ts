import { GoogleGenAI, Type } from "@google/genai";
import { LevelData } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateLevelFromPrompt = async (prompt: string): Promise<LevelData | null> => {
  if (!apiKey) {
    console.warn("No API Key available for Gemini.");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a 12x12 binary grid (array of arrays, using 0 and 1) representing the simple silhouette of: ${prompt}. 
      1 is solid, 0 is empty. Ensure the shape is recognizable but simple (pixel art style).
      Return ONLY the raw JSON object conforming to the schema.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            grid: {
              type: Type.ARRAY,
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.NUMBER
                }
              }
            },
            name: {
              type: Type.STRING
            }
          },
          required: ["grid", "name"]
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return {
        id: `gen-${Date.now()}`,
        name: data.name || prompt,
        grid: data.grid,
        difficulty: 'medium'
      };
    }
    return null;

  } catch (error) {
    console.error("Failed to generate level:", error);
    return null;
  }
};
