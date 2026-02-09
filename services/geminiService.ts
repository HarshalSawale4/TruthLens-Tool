
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Claim, VerificationResult, GroundingSource } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const extractClaims = async (
  fileData?: { data: string; mimeType: string },
  url?: string
): Promise<Claim[]> => {
  const ai = getAI();
  const prompt = `
    Analyze the provided content (document, video, or URL) and extract 3 to 5 core factual claims.
    A factual claim is a specific statement that can be verified against external data.
    Return the result as a JSON array of objects with 'text' and 'category' properties.
    Target URL: ${url || 'N/A'}
  `;

  const parts: any[] = [{ text: prompt }];
  if (fileData) {
    parts.push({
      inlineData: {
        data: fileData.data,
        mimeType: fileData.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: { parts: parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            category: { type: Type.STRING }
          },
          required: ["text", "category"]
        }
      }
    }
  });

  const parsed: any[] = JSON.parse(response.text || "[]");
  return parsed.map((item, index) => ({
    id: `claim-${index}`,
    text: item.text,
    category: item.category
  }));
};

export const verifyVisualEvidence = async (
  claims: string[],
  videoData: { data: string; mimeType: string }
): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: videoData.mimeType,
            data: videoData.data
          }
        },
        {
          text: `Cross-reference these claims against the visual evidence provided in the video:
          ${claims.map(c => `- ${c}`).join('\n')}
          
          Provide specific timestamps for any visual contradictions or confirmations.
          Analyze the visual details deeply.`
        }
      ]
    },
    config: {
      thinkingConfig: { thinkingBudget: 16000 }
    }
  });

  return response.text || "No visual analysis generated.";
};

export const performInitialVerification = async (claim: string): Promise<VerificationResult> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Verify this claim: "${claim}". Provide a status (verified/refuted/inconclusive), a summary, and a confidence score (0-1).`,
    config: {
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingBudget: 12000 }
    }
  });

  return parseVerificationResponse(response, '');
};

export const performGapAnalysis = async (claim: string, previousResult: VerificationResult): Promise<{ hasGaps: boolean; query: string }> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Review the verification status of this claim: "${claim}". 
    Findings so far: ${previousResult.summary}. 
    Are there missing details or conflicting evidence? 
    If yes, provide a specific search query to resolve the ambiguity. 
    If the evidence is solid, say "NO_GAPS".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          hasGaps: { type: Type.BOOLEAN },
          query: { type: Type.STRING, description: "Query to resolve gaps" }
        },
        required: ["hasGaps", "query"]
      }
    }
  });

  const result = JSON.parse(response.text || '{"hasGaps": false, "query": ""}');
  return result;
};

export const performDeepDive = async (claim: string, gapQuery: string): Promise<VerificationResult> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Specific deep-dive for claim: "${claim}". 
    Targeted search query: "${gapQuery}". 
    Provide final synthesized verification status and evidence.`,
    config: {
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingBudget: 24000 }
    }
  });

  return parseVerificationResponse(response, '');
};

function parseVerificationResponse(response: GenerateContentResponse, claimId: string): VerificationResult {
  const text = response.text || "Verification inconclusive.";
  const statusMatch = text.toLowerCase().match(/(verified|refuted|inconclusive)/);
  const status: any = statusMatch ? statusMatch[0] : 'inconclusive';
  
  const sources: GroundingSource[] = [];
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (groundingChunks) {
    groundingChunks.forEach((chunk: any) => {
      if (chunk.web) {
        sources.push({ title: chunk.web.title || "Source", uri: chunk.web.uri });
      }
    });
  }

  return {
    claimId,
    status,
    summary: text,
    sources: sources.filter((v, i, a) => a.findIndex(t => t.uri === v.uri) === i),
    confidence: status === 'inconclusive' ? 0.3 : 0.8
  };
}
