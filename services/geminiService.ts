import { GoogleGenAI, Type } from "@google/genai";
import { COGNITAS_SYSTEM_PROMPT } from "../constants";
import { CognitasResponse } from "../types";

export const analyzePaper = async (
  content: string, 
  mimeType: string = 'text/plain',
  isBase64: boolean = false
): Promise<CognitasResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please select a key.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Cognitas requires high reasoning capabilities
  const modelId = "gemini-2.5-flash"; 

  const inputPart = isBase64 
    ? { inlineData: { data: content, mimeType: mimeType } }
    : { text: content };

  const response = await ai.models.generateContent({
    model: modelId,
    contents: {
      parts: [inputPart],
    },
    config: {
      systemInstruction: COGNITAS_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      temperature: 0.2, // Low temperature for analytical precision
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from Cognitas Core.");

  try {
    const json = JSON.parse(text) as CognitasResponse;
    return json;
  } catch (e) {
    console.error("Failed to parse Cognitas JSON:", text);
    throw new Error("Cognitas Core output malformed.");
  }
};
