
import { GoogleGenAI, Type } from "@google/genai";
import { FilterRules, AnalysisResult } from "../types";

export const analyzePostFromUrl = async (
  url: string,
  rules: FilterRules
): Promise<{results: AnalysisResult[], sources: any[]}> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    You are an expert social media moderator for the Egyptian French Cable Company (EFC).
    
    Target Post URL: ${url}
    
    Competition Verification Steps:
    1. Identify participants who predicted: "${rules.matchPrediction}"
    2. Check for at least ${rules.mentionsCount} friend tags/mentions.
    3. Look for interaction signals.
    
    CRITICAL INSTRUCTION FOR DIRECT LINKS:
    The user needs to reply directly to the WINNING comments without searching for them manually.
    - You MUST use Google Search to locate the EXACT permalink for each winning comment.
    - A direct comment link MUST contain a 'comment_id' or 'reply_id' parameter.
    - Example: https://www.facebook.com/[POST_ID]/posts/[STORY_ID]/?comment_id=[ID]
    - Do NOT return the main post URL if you can find the specific comment ID.
    - Check the 'groundingChunks' and URLs in the search results to find these specific anchors.
    
    Return the analysis in JSON format:
    {
      "analysis": [
        {
          "userName": "Name",
          "commentText": "Text",
          "isWinner": true,
          "reason": "Arabic reason",
          "predictionExtracted": "Score",
          "mentionsDetected": number,
          "confidenceScore": 0-100,
          "commentUrl": "THE_DIRECT_COMMENT_PERMALINK_OR_DEEP_LINK"
        }
      ]
    }
    
    Important: If the exact comment URL is absolutely not found in search results, try to provide the URL of the participant's specific profile as a secondary fallback, but your primary goal is the 'comment_id' link.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  userId: { type: Type.STRING },
                  userName: { type: Type.STRING },
                  commentText: { type: Type.STRING },
                  isWinner: { type: Type.BOOLEAN },
                  reason: { type: Type.STRING },
                  predictionExtracted: { type: Type.STRING },
                  mentionsDetected: { type: Type.NUMBER },
                  confidenceScore: { type: Type.NUMBER },
                  commentUrl: { type: Type.STRING, description: "Direct deep link to the specific Facebook comment" }
                },
                required: ["userName", "commentText", "isWinner", "reason", "commentUrl"]
              }
            }
          },
          required: ["analysis"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    return {
      results: data.analysis || [],
      sources: sources
    };
  } catch (error) {
    console.error("AI Analysis Error:", error);
    throw error;
  }
};
