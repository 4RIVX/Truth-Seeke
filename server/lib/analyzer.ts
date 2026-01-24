import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export interface AnalysisResultData {
  score: number;
  category: "Credible" | "Uncertain" | "Misinformation" | "Satire";
  credibilityBreakdown: {
    sourceCredibility: number; // 0-100
    contentAnalysis: number; // 0-100
    entityVerification: number; // 0-100
  };
  entities: Array<{
    text: string;
    label: string;
    description: string;
    verified: boolean;
  }>;
  evidence: Array<{
    text: string;
    reason: string;
    severity: "low" | "medium" | "high";
  }>;
}

export async function analyzeContent(text: string, url?: string): Promise<AnalysisResultData> {
  const prompt = `
    You are TruthGuard Pro, an advanced AI system for detecting fake news and disinformation.
    Analyze the following content for credibility.
    
    Source URL: ${url || "Not provided"}
    Content: "${text.substring(0, 5000)}" // Limit text length
    
    Provide a detailed JSON response with the following structure:
    {
      "score": number (0-100, where 100 is completely credible),
      "category": string ("Credible", "Uncertain", "Misinformation", "Satire"),
      "credibilityBreakdown": {
        "sourceCredibility": number (0-100),
        "contentAnalysis": number (0-100),
        "entityVerification": number (0-100)
      },
      "entities": [
        { "text": "entity name", "label": "PERSON/ORG/GPE", "description": "brief context", "verified": boolean }
      ],
      "evidence": [
        { "text": "quote or claim", "reason": "why this is flagged", "severity": "low/medium/high" }
      ]
    }
    
    Strictly output VALID JSON only. No markdown formatting.
  `;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are a professional fact-checker API. Output raw JSON." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("Empty response from AI");
    
    return JSON.parse(content) as AnalysisResultData;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    // Fallback/Mock response in case of AI failure (should be rare)
    return {
      score: 50,
      category: "Uncertain",
      credibilityBreakdown: { sourceCredibility: 50, contentAnalysis: 50, entityVerification: 50 },
      entities: [],
      evidence: [{ text: "System Error", reason: "AI Analysis unavailable", severity: "high" }]
    };
  }
}
