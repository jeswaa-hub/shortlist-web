// API Key Rotator & Resilient Key Pooling System
// Supports multiple keys per provider with automatic round-robin and rate-limit cooldown

interface KeyHealth {
  key: string;
  cooldownUntil: number;
  failureCount: number;
  lastUsed: number;
}

class KeyRotator {
  private pools: Map<string, KeyHealth[]> = new Map();
  private currentIndices: Map<string, number> = new Map();

  /**
   * Initializes or refreshes keys for a provider from environment variables
   */
  private initializeProviderKeys(provider: "openrouter" | "gemini" | "groq"): KeyHealth[] {
    let rawEnv = "";
    if (provider === "openrouter") {
      rawEnv = process.env.OPENROUTER_API_KEYS || process.env.OPENROUTER_API_KEY || "";
    } else if (provider === "gemini") {
      rawEnv = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || "";
    } else if (provider === "groq") {
      rawEnv = process.env.GROQ_API_KEYS || process.env.GROQ_API_KEY || "";
    }

    const keys = rawEnv
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k.length > 0);

    const existingPool = this.pools.get(provider) || [];
    const pool: KeyHealth[] = keys.map((key) => {
      const existing = existingPool.find((item) => item.key === key);
      return existing || { key, cooldownUntil: 0, failureCount: 0, lastUsed: 0 };
    });

    this.pools.set(provider, pool);
    return pool;
  }

  /**
   * Gets the next available, healthy API key for a provider
   */
  public getNextKey(provider: "openrouter" | "gemini" | "groq"): string | null {
    let pool = this.pools.get(provider);
    if (!pool || pool.length === 0) {
      pool = this.initializeProviderKeys(provider);
    }

    if (!pool || pool.length === 0) return null;

    const now = Date.now();
    const availableKeys = pool.filter((item) => item.cooldownUntil <= now);

    // If all keys are on cooldown, fall back to the one whose cooldown expires soonest
    const candidateList = availableKeys.length > 0 ? availableKeys : pool;

    let currentIndex = this.currentIndices.get(provider) || 0;
    const selected = candidateList[currentIndex % candidateList.length];

    // Increment index for round-robin
    this.currentIndices.set(provider, (currentIndex + 1) % candidateList.length);
    selected.lastUsed = now;

    return selected.key;
  }

  /**
   * Returns all available keys for a provider to allow iterative trying
   */
  public getAllKeys(provider: "openrouter" | "gemini" | "groq"): string[] {
    let pool = this.pools.get(provider);
    if (!pool || pool.length === 0) {
      pool = this.initializeProviderKeys(provider);
    }
    if (!pool || pool.length === 0) return [];

    const now = Date.now();
    // Sort available keys first (least recently used & not on cooldown)
    const sorted = [...pool].sort((a, b) => {
      const aCool = a.cooldownUntil > now ? 1 : 0;
      const bCool = b.cooldownUntil > now ? 1 : 0;
      if (aCool !== bCool) return aCool - bCool;
      return a.lastUsed - b.lastUsed;
    });

    return sorted.map((item) => item.key);
  }

  /**
   * Reports key failure (e.g., HTTP 429 Rate Limit or Quota Exceeded)
   * Places key in temporary cooldown
   */
  public reportFailure(
    provider: "openrouter" | "gemini" | "groq",
    key: string,
    statusCode?: number
  ) {
    const pool = this.pools.get(provider);
    if (!pool) return;

    const item = pool.find((k) => k.key === key);
    if (item) {
      item.failureCount += 1;
      // 60s cooldown for 429/quota, 20s for general failure
      const cooldownDuration = statusCode === 429 ? 60_000 : 20_000;
      item.cooldownUntil = Date.now() + cooldownDuration;
      console.warn(
        `[KeyRotator] Provider ${provider} key ...${key.slice(-4)} failed (status: ${statusCode}). Cooldown for ${cooldownDuration / 1000}s`
      );
    }
  }

  /**
   * Reports successful call with a key
   */
  public reportSuccess(provider: "openrouter" | "gemini" | "groq", key: string) {
    const pool = this.pools.get(provider);
    if (!pool) return;

    const item = pool.find((k) => k.key === key);
    if (item) {
      item.failureCount = 0;
      item.cooldownUntil = 0;
    }
  }
}

export const keyRotator = new KeyRotator();
