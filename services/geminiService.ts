import { GoogleGenAI, Type } from "@google/genai";
import { Vehicle, DiagnosticResult, PartIdentificationResult, MarketValueResult, RepairShopResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are an expert automotive mechanic AI called "AutoFix". 
Your input will be a combination of car details (Year, Make, Model) and user media (Audio of engine, Image of parts, or Video of symptoms).

Your Constraints:
1. Safety First: If a repair is dangerous (e.g., fuel lines, high-voltage EV batteries), strictly advise professional help in the repair_steps.
2. Part Identification: You MUST identify the specific part shown in images or described.
3. Output Format: You must return a valid JSON object.
`;

export const diagnoseVehicleIssue = async (
  vehicle: Vehicle,
  userText: string,
  obdCode?: string,
  mediaFile?: { data: string; mimeType: string }
): Promise<DiagnosticResult> => {
  
  const vehicleContext = `Current Vehicle Context: ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim || ''} with ${vehicle.mileage} miles.`;
  const obdContext = obdCode ? `OBD-II Error Code Triggered: ${obdCode}. Include specific diagnostics for this code.` : 'No OBD-II code provided.';
  
  const prompt = `${vehicleContext}\n${obdContext}\nUser Complaint: ${userText}\n\nAnalyze the provided information and media (if any) to diagnose the issue.`;

  const parts: any[] = [{ text: prompt }];

  if (mediaFile) {
    parts.push({
      inlineData: {
        data: mediaFile.data,
        mimeType: mediaFile.mimeType,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnosis_title: { type: Type.STRING, description: "Short name of the issue" },
            confidence_score: { type: Type.NUMBER, description: "Confidence score 0-100" },
            part_name: { type: Type.STRING, description: "The exact technical name of the part needed" },
            repair_steps: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "A list of 5-7 concise repair steps"
            },
            tool_list: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of tools required"
            },
            search_query: { type: Type.STRING, description: "A string optimized for Amazon/eBay search" }
          },
          required: ["diagnosis_title", "confidence_score", "part_name", "repair_steps", "tool_list", "search_query"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(resultText) as DiagnosticResult;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const identifyCarPart = async (
  mediaFile: { data: string; mimeType: string }
): Promise<PartIdentificationResult> => {

  const prompt = "Identify the car part in this image. Explain what it does, signs that it's failing, and provide recommendations for repair and a search query for a replacement.";

  const parts = [
    { text: prompt },
    {
      inlineData: {
        data: mediaFile.data,
        mimeType: mediaFile.mimeType,
      }
    }
  ];

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          part_name: { type: Type.STRING, description: "Name of the part" },
          description: { type: Type.STRING, description: "What the part does" },
          symptoms_of_failure: { type: Type.ARRAY, items: { type: Type.STRING } },
          repair_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          replacement_query: { type: Type.STRING, description: "Search query for buying the part" }
        },
        required: ["part_name", "description", "symptoms_of_failure", "repair_recommendations", "replacement_query"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to identify part");
  return JSON.parse(text) as PartIdentificationResult;
};

export const generateCarImage = async (vehicle: Vehicle): Promise<string> => {

  const prompt = `A high-quality, photorealistic automotive studio photography shot of a ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim || ''}, white background, 4k resolution, cinematic lighting, side profile view.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
};

export const getVehicleMarketValue = async (vehicle: Vehicle): Promise<MarketValueResult> => {

  const prompt = `
    Provide a market valuation for a ${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim || ''} with ${vehicle.mileage} miles located in or near zip code ${vehicle.zipCode || 'US'}.
    Also list 3 popular dealership chains in that area that might accept trade-ins.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: [{ text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          trade_in_value: { type: Type.STRING, description: "Estimated trade-in value range (e.g. $10,000 - $12,000)" },
          private_party_value: { type: Type.STRING, description: "Estimated private party value range" },
          market_trend: { type: Type.STRING, enum: ["Up", "Down", "Stable"] },
          dealerships: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                location: { type: Type.STRING },
                phone: { type: Type.STRING }
              }
            }
          }
        },
        required: ["trade_in_value", "private_party_value", "market_trend", "dealerships"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to get market value");
  return JSON.parse(text) as MarketValueResult;
};

export const getLocalMechanics = async (zipCode: string): Promise<RepairShopResult[]> => {

  const prompt = `List 3 highly-rated auto repair shops near zip code ${zipCode}. Include specialty if known.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: [{ text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            address: { type: Type.STRING },
            phone: { type: Type.STRING },
            specialty: { type: Type.STRING },
            rating: { type: Type.STRING, description: "e.g. 4.8 stars" }
          },
          required: ["name", "address", "phone", "specialty", "rating"]
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to get mechanics");
  return JSON.parse(text) as RepairShopResult[];
};

export const getMaintenanceSchedule = async (vehicle: Vehicle): Promise<{ title: string; dueIn: string; type: string }[]> => {
  const prompt = `
    Based on a ${vehicle.year} ${vehicle.make} ${vehicle.model} with ${vehicle.mileage} miles, provide 3 upcoming recommended maintenance items.
    Return a JSON array.
  `;

  const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [{ text: prompt }] },
      config: {
          responseMimeType: "application/json",
          responseSchema: {
              type: Type.ARRAY,
              items: {
                  type: Type.OBJECT,
                  properties: {
                      title: { type: Type.STRING },
                      dueIn: { type: Type.STRING, description: "e.g. '500 miles' or 'Overdue'" },
                      type: { type: Type.STRING, enum: ['oil', 'tires', 'check', 'other'] }
                  },
                  required: ['title', 'dueIn', 'type']
              }
          }
      }
  });

  const text = response.text;
  if(!text) return [];
  return JSON.parse(text);
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      let encoded = reader.result?.toString().replace(/^data:(.*,)?/, "");
      if (encoded && (encoded.length % 4) > 0) {
        encoded += "=".repeat(4 - (encoded.length % 4));
      }
      resolve(encoded || "");
    };
    reader.onerror = (error) => reject(error);
  });
};