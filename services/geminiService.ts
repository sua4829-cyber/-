
import { GoogleGenAI, Type } from "@google/genai";
import { DesignResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const getDesignGuidance = async (userPrompt: string): Promise<DesignResponse> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analyze this design concept: "${userPrompt}". 
    Create a custom keycap configuration following "Warm Minimalism" principles.
    Palette: Neutrals (#F2F2F2, #2C2C2C) with Soft Brown (#8D6E63, Sand, Earth Brown) accents.
    Style: Organic marbling or resin art texture. Create a flowing, swirling pattern like liquid ink in water or polished marble. Use deep colors with gold or copper veins to mimic premium artisan keycaps.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          prompt_for_visual: { type: Type.STRING, description: "Detailed English prompt for a minimalist line art legend." },
          base_color: { type: Type.STRING, description: "HEX code for the keycap body." },
          accent_color: { type: Type.STRING, description: "HEX code for the design point." },
          material: { type: Type.STRING, enum: ["PBT", "ABS", "PC"], description: "Recommended material." },
          texture_detail: { type: Type.STRING, description: "Visual description of the texture." },
          design_layout: { type: Type.STRING, enum: ["Top", "Front Side", "Full"], description: "Legend placement." }
        },
        required: ["prompt_for_visual", "base_color", "accent_color", "material", "texture_detail", "design_layout"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim()) as DesignResponse;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Could not interpret design prompt.");
  }
};

export const generateLegendImage = async (prompt: string): Promise<string | undefined> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `A full-coverage artistic botanical illustration of ${prompt}. The design should spread across the entire frame, featuring a rich vintage painting style with brown ink textures. No borders, full bleed composition, fine art quality.` }]
    },
    config: {
      imageConfig: { aspectRatio: "1:1" }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return undefined;
};
