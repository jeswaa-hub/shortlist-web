// Unified AI provider — OpenRouter Free tier -> Gemini Free tier -> Groq Free tier

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatResponse {
  content: string;
  provider: "openrouter" | "gemini" | "groq";
}

// 100% Free models on OpenRouter
const OPENROUTER_FREE_MODELS = [
  "openrouter/free",                          // OpenRouter's smart free router
  "nvidia/nemotron-3-super-120b-a12b:free",   // NVIDIA Nemotron 3 Super 120B
  "google/gemma-4-31b-it:free",               // Google Gemma 31B
];

// Gemini models (Google AI Studio Free Tier: 1,500 requests/day)
const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-2.5-flash-lite",
];

// Groq models (Free Tier: 14,400 requests/day, ultra-fast inference)
const GROQ_MODELS = [
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];

/**
 * Strips internal reasoning, thought blocks (<think>...</think>), or thinking preambles
 * that some reasoning models output before the actual response.
 */
export function stripThinkingProcess(text: string): string {
  if (!text) return "";
  let clean = text;

  // Strip <think>...</think> tags
  clean = clean.replace(/<think>[\s\S]*?<\/think>/gi, "");

  // If a cover letter starts with "Dear ...", strip everything before it
  const dearIndex = clean.search(/\bDear\s+([A-Z][a-z]+|\w+)/i);
  if (dearIndex !== -1 && dearIndex > 0) {
    clean = clean.slice(dearIndex);
  } else {
    // Strip common thinking headers
    clean = clean.replace(/^(?:Here['’]?s\s+(?:a\s+)?thinking\s+process:?|Thinking\s+Process:?|Plan:|Drafting:)[\s\S]*?\n\n+/i, "");
  }

  return clean.trim();
}

import { keyRotator } from "./key-rotator";

export async function chatCompletion(
  messages: ChatMessage[],
  options: {
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  } = {}
): Promise<ChatResponse> {
  const { temperature = 0.7, maxTokens = 4096, jsonMode = false } = options;

  // 1. Try OpenRouter Free Models with Key Rotation
  const openrouterKeys = keyRotator.getAllKeys("openrouter");
  for (const openrouterKey of openrouterKeys) {
    for (const model of OPENROUTER_FREE_MODELS) {
      try {
        const response = await fetch(
          "https://openrouter.ai/api/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${openrouterKey}`,
              "HTTP-Referer": "http://localhost:3000",
              "X-Title": "ShortList AI",
            },
            body: JSON.stringify({
              model,
              messages,
              temperature,
              max_tokens: maxTokens,
              include_reasoning: false,
              ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const rawContent = data.choices?.[0]?.message?.content || "";
          const content = stripThinkingProcess(rawContent);
          if (content && content.trim().length > 20) {
            keyRotator.reportSuccess("openrouter", openrouterKey);
            console.log(`[AI] Used OpenRouter model: ${model}`);
            return { content: content.trim(), provider: "openrouter" };
          }
        } else {
          keyRotator.reportFailure("openrouter", openrouterKey, response.status);
          const errText = await response.text();
          console.warn(`[AI] OpenRouter model ${model} failed (${response.status}): ${errText}`);
        }
      } catch (err) {
        keyRotator.reportFailure("openrouter", openrouterKey);
        console.warn(`[AI] OpenRouter model ${model} error:`, err);
      }
    }
  }

  // 2. Fall back to Google Gemini with Key Rotation
  const geminiKeys = keyRotator.getAllKeys("gemini");
  for (const geminiKey of geminiKeys) {
    for (const model of GEMINI_MODELS) {
      try {
        const contents = messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        }));

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents,
              generationConfig: {
                temperature,
                maxOutputTokens: Math.max(maxTokens, 4096),
                thinkingConfig: {
                  thinkingBudget: 0,
                },
                ...(jsonMode ? { responseMimeType: "application/json" } : {}),
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const parts = data.candidates?.[0]?.content?.parts || [];
          const rawContent = parts
            .filter((p: any) => !p.thought)
            .map((p: any) => p.text || "")
            .join("");
          const content = stripThinkingProcess(rawContent);

          if (content && content.trim().length > 20) {
            keyRotator.reportSuccess("gemini", geminiKey);
            console.log(`[AI] Used Gemini model: ${model}`);
            return { content: content.trim(), provider: "gemini" };
          }
        } else {
          keyRotator.reportFailure("gemini", geminiKey, response.status);
          const errText = await response.text();
          console.warn(`[AI] Gemini model ${model} failed (${response.status}): ${errText}`);
        }
      } catch (err) {
        keyRotator.reportFailure("gemini", geminiKey);
        console.warn(`[AI] Gemini model ${model} error:`, err);
      }
    }
  }

  // 3. Fall back to Groq with Key Rotation
  const groqKeys = keyRotator.getAllKeys("groq");
  for (const groqKey of groqKeys) {
    for (const model of GROQ_MODELS) {
      try {
        const response = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${groqKey}`,
            },
            body: JSON.stringify({
              model,
              messages,
              temperature,
              max_tokens: maxTokens,
              ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const rawContent = data.choices?.[0]?.message?.content || "";
          const content = stripThinkingProcess(rawContent);
          if (content && content.trim().length > 20) {
            keyRotator.reportSuccess("groq", groqKey);
            console.log(`[AI] Used Groq model: ${model}`);
            return { content: content.trim(), provider: "groq" };
          }
        } else {
          keyRotator.reportFailure("groq", groqKey, response.status);
          const errText = await response.text();
          console.warn(`[AI] Groq model ${model} failed (${response.status}): ${errText}`);
        }
      } catch (err) {
        keyRotator.reportFailure("groq", groqKey);
        console.warn(`[AI] Groq model ${model} error:`, err);
      }
    }
  }

  throw new Error("All AI providers and keys failed. Check your API keys and try again.");
}

export function parseJsonResponse(text: string): Record<string, unknown> | null {
  const cleaned = stripThinkingProcess(text);
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  try {
    return JSON.parse(jsonMatch[0]);
  } catch {
    return null;
  }
}
