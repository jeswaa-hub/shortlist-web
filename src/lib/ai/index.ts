import { AIProvider, AIProviderName } from "./provider";
import { GeminiProvider } from "./gemini";
import { OpenRouterProvider } from "./openrouter";

export function getAIProvider(provider: AIProviderName = "gemini"): AIProvider {
  switch (provider) {
    case "gemini": {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY not set");
      return new GeminiProvider(apiKey);
    }
    case "openrouter": {
      const apiKey = process.env.OPENROUTER_API_KEY;
      if (!apiKey) throw new Error("OPENROUTER_API_KEY not set");
      return new OpenRouterProvider(apiKey);
    }
    default:
      throw new Error(`Unknown AI provider: ${provider}`);
  }
}

export type { AIProvider, AIAnalysisResult } from "./provider";
