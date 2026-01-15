
import { GoogleGenAI } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDesignImage = async (prompt: string, styleModifier?: string): Promise<string | null> => {
  const ai = getAI();
  const finalPrompt = styleModifier 
    ? `Create a high-quality graphic for a print-on-demand product. Style: ${styleModifier}. Subject: ${prompt}. The design must be centered with a clean background suitable for printing on merchandise.`
    : `Create a professional high-resolution graphic design for a print-on-demand product. Subject: ${prompt}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: finalPrompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Design Generation Error:", error);
    return null;
  }
};

export const refinePrompt = async (userInput: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Transform this user idea into a precise graphic design prompt for a print shop: "${userInput}". focus on visual details, lighting, and composition. keep it under 40 words.`,
    });
    return response.text || userInput;
  } catch (error) {
    return userInput;
  }
};

export const performVisualAudit = async (imageUrl: string, productType: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          inlineData: {
            mimeType: "image/png",
            data: imageUrl.split(',')[1]
          }
        },
        {
          text: `You are a professional print-on-demand quality control technician. Audit this design for a ${productType}. Analyze contrast, color bleed potential, and whether it fits a professional merchandise aesthetic. Provide a technical verdict in 3 bullet points. Start with a clear "PASS" or "MARGINAL" or "FAIL".`
        }
      ]
    });
    return response.text || "Audit failed: AI technical link interrupted.";
  } catch (error) {
    console.error("Visual Audit Error:", error);
    return "Manual review required: AI-Vision link unavailable.";
  }
};
