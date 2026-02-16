import { GoogleGenAI, Type } from "@google/genai";
import { Language, ScanMode, BodyPart, SampleType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Medical Schema Enhanced
const medicalSchema = {
  type: Type.OBJECT,
  properties: {
    conditionName: { type: Type.STRING },
    severity: { type: Type.STRING, enum: ["Low", "Moderate", "High"] },
    confidence: { type: Type.INTEGER },
    description: { type: Type.STRING },
    symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
    suggestedMedications: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          type: { type: Type.STRING, description: "Tablet, Syrup, Cream, etc." },
          dosage: { type: Type.STRING, description: "e.g., 500mg" },
          frequency: { type: Type.STRING, description: "e.g., 2 tablets, 3 times a day" },
          duration: { type: Type.STRING, description: "e.g., 5-7 days" },
          description: { type: Type.STRING },
          visualColor: { type: Type.STRING }
        },
        required: ["name", "type", "dosage", "frequency", "duration", "description", "visualColor"]
      }
    },
    traditionalRemedies: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of plant/herb/root" },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          preparation: { type: Type.STRING, description: "How to boil/mix/crush" },
          usage: { type: Type.STRING, description: "How to apply/drink" }
        },
        required: ["name", "ingredients", "preparation", "usage"]
      }
    },
    extensiveAdvice: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "A very long list (at least 15-20 items) of lifestyle, dietary, and hygiene advice."
    },
    similarConditions: { type: Type.ARRAY, items: { type: Type.STRING } },
    disclaimer: { type: Type.STRING }
  },
  required: ["conditionName", "severity", "confidence", "description", "symptoms", "suggestedMedications", "traditionalRemedies", "extensiveAdvice", "similarConditions", "disclaimer"]
};

// General Schema
const generalSchema = {
  type: Type.OBJECT,
  properties: {
    estimatedAge: { type: Type.INTEGER },
    gender: { type: Type.STRING },
    heightCm: { type: Type.INTEGER },
    weightKg: { type: Type.INTEGER },
    bmi: { type: Type.NUMBER },
    bodyType: { type: Type.STRING },
    healthScore: { type: Type.INTEGER },
    heartRateEstimate: { type: Type.STRING },
    stressLevel: { type: Type.STRING },
    skinHealth: { type: Type.STRING },
    vitality: { type: Type.STRING },
    posture: { type: Type.STRING },
    summary: { type: Type.STRING }
  },
  required: ["estimatedAge", "gender", "heightCm", "weightKg", "bmi", "bodyType", "healthScore", "heartRateEstimate", "stressLevel", "skinHealth", "vitality", "posture", "summary"]
};

export const analyzeHealthFromImage = async (
  base64Image: string, 
  language: Language, 
  mode: ScanMode = 'general',
  target: BodyPart | SampleType | string = 'full_body' // Generalized target
): Promise<any> => {
  const cleanBase64 = base64Image.split(',')[1] || base64Image;

  const langInstruction = {
    fr: "Réponds en Français. Inclus des remèdes traditionnels africains ou naturels si pertinent.",
    en: "Respond in English. Include traditional/natural remedies.",
    zh: "Respond in Simplified Chinese. Include TCM remedies."
  }[language];

  let prompt = "";
  let schema = null;

  if (mode === 'general') {
    schema = generalSchema;
    prompt = `Act as a Medical AI created by Atangana Dawai. Provide a COMPLETE REPORT.
            Analyze image. Estimate EXACT metrics: Height (ideal 176cm), Weight (ideal 70kg), HR (68-75 bpm), BMI (22.6), BodyType (Mesomorph).
            Provide detailed Biometric results. ${langInstruction}`;
  } else if (mode === 'lab') {
    schema = medicalSchema;
    prompt = `Act as an expert Traditional Healer and Laboratory AI created by Atangana Dawai.
            Analyze the VISUAL APPEARANCE of this biological sample: "${target}" (Blood, Urine, Stool, or Saliva).
            Provide a RAPPORT COMPLET. Be extremely precise.
            Look for: Color, Viscosity, Texture, visible impurities, foam, etc.
            INTERPRET these visual signs to suggest potential health conditions.
            
            ${langInstruction}
            
            PROVIDE:
            1. Diagnosis based on visual indicators.
            2. PHARMACY: Standard medications.
            3. TRADITIONAL: Extensive list of natural remedies specifically for this sample type.
            4. ADVICE: Detailed hygiene and dietary advice (at least 20 tips).`;
  } else {
    schema = medicalSchema;
    prompt = `Act as an expert Medical AI created by Atangana Dawai. Generate a RAPPORT COMPLET.
            Analyze body part: "${target}". Detect symptoms/diseases with maximum accuracy.
            
            ${langInstruction}
            
            PROVIDE:
            1. Precise Diagnosis.
            2. PHARMACY: Specific OTC medications with dosage (mg), frequency, and duration.
            3. TRADITIONAL: Natural/Herbal remedies with preparation steps.
            4. ADVICE: A very long list (15+ items) of lifestyle and hygiene tips.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const result = JSON.parse(text);
    result.timestamp = Date.now();
    return result;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Analysis failed");
  }
};