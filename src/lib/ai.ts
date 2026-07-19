import type { ContentBrief } from "@/types";

interface GenerateBriefInput {
  keyword: string;
  competitorUrls?: string[];
}

export async function generateBrief(
  input: GenerateBriefInput
): Promise<Omit<ContentBrief, "id" | "user_id" | "created_at">> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not set — get a free key at https://aistudio.google.com/apikey");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: `You are an expert SEO content strategist. Generate a detailed content brief for the given keyword.

Return ONLY valid JSON (no markdown fences, no \`\`\`) with this exact shape:
{
  "title": "Recommended article title",
  "target_word_count": 1500,
  "outline": [
    { "heading": "H2 section title", "level": 2, "points": ["key point to cover"] }
  ],
  "key_entities": ["entity1", "entity2"],
  "questions_to_answer": ["question1"],
  "suggested_internal_links": ["topic1", "topic2"],
  "serp_analysis": {
    "avg_word_count": 1200,
    "avg_heading_count": 6,
    "common_topics": ["topic"],
    "content_gaps": ["gap"]
  }
}`
          }]
        },
        contents: [{
          parts: [{
            text: `Keyword: "${input.keyword}"${
              input.competitorUrls?.length
                ? `\nTop competing URLs:\n${input.competitorUrls.join("\n")}`
                : ""
            }\n\nAnalyze the search intent and competition. Generate a comprehensive content brief that would outrank the current top results.`
          }]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4000,
        },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini API error: ${err}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("Gemini returned empty response");
  }

  // Strip markdown fences if present
  const json = text.replace(/^```(?:json)?\s*|\s*```$/g, "");
  return JSON.parse(json);
}
