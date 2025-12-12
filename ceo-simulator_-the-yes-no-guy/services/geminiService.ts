import { GoogleGenAI, Type } from "@google/genai";
import { Scenario } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are the game engine for a satirical corporate management game called "CEO Simulator".
Your job is to generate funny, bizarre, or serious scenarios where a character approaches the CEO's desk with a request.
The CEO can only say YES or NO.

The characters can be typical employees, aggressive investors, confused interns, or completely random entities (aliens, animals, time travelers).
Be creative and varied.

You must define the consequences of a YES or a NO decision on three metrics:
1. Money (Company finances)
2. Happiness (Employee morale)
3. Reputation (Public perception)

Values should generally range between -20 and +20.
Make sure the trade-offs are tough or funny. Sometimes a YES hurts everything, sometimes it saves the day.
`;

export const generateScenario = async (currentDay: number): Promise<Scenario> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a scenario for Day ${currentDay} of the CEO's tenure.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            characterName: { type: Type.STRING },
            characterRole: { type: Type.STRING },
            visualDescription: { type: Type.STRING, description: "A short keyword to use for a random image generator (e.g. 'businessman', 'punk', 'cat')" },
            requestText: { type: Type.STRING, description: "The dialogue spoken by the character to the CEO." },
            yesEffect: {
              type: Type.OBJECT,
              properties: {
                money: { type: Type.INTEGER },
                happiness: { type: Type.INTEGER },
                reputation: { type: Type.INTEGER },
              },
              required: ["money", "happiness", "reputation"],
            },
            noEffect: {
              type: Type.OBJECT,
              properties: {
                money: { type: Type.INTEGER },
                happiness: { type: Type.INTEGER },
                reputation: { type: Type.INTEGER },
              },
              required: ["money", "happiness", "reputation"],
            },
          },
          required: ["characterName", "characterRole", "visualDescription", "requestText", "yesEffect", "noEffect"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    
    return {
      id: crypto.randomUUID(),
      ...data
    } as Scenario;

  } catch (error) {
    console.error("Failed to generate scenario:", error);
    // Fallback scenario in case of API failure
    return {
      id: "fallback",
      characterName: "Intern Dave",
      characterRole: "Unpaid Intern",
      visualDescription: "confused",
      requestText: " The API is down... should we just pretend we're working?",
      yesEffect: { money: 0, happiness: 5, reputation: -5 },
      noEffect: { money: 0, happiness: -10, reputation: 0 },
    };
  }
};
