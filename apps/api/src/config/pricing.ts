
export interface TokenRates {
  input: number;
  output: number;
  cachedInput?: number;
}

export interface CacheWriteRates {
  short?: number;
  long?: number;
}

export interface LongContextPricing {
  threshold: number;
  input: number;
  output: number;
  cachedInput?: number;
  cacheWrite?: number;
}

export interface ScheduledTokenRates {
  peak: TokenRates;
  offPeak: TokenRates;
}

export interface ModelPricing {
  providerId: string;
  modelId: string;

  currency: "USD";
  unit: "per_1m_tokens";

  // Regular pricing
  standard: TokenRates;

  // Optional cache creation/write costs
  cacheWrite?: CacheWriteRates;

  // Optional time-based pricing
  scheduled?: ScheduledTokenRates;

  // Optional long-context pricing
  longContext?: LongContextPricing;

  // Keep null until verified from official provider documentation
  batchMultiplier: number | null;

  sourceUrl: string;
  checkedAt: string;
}

export const MODEL_PRICING: ModelPricing[] = [
  // ==========================================
  // OPENAI
  // ==========================================

  {
    providerId: "openai",
    modelId: "gpt-6.3-astra",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 8,
      output: 40,
      cachedInput: 0.4,
    },
    cacheWrite: {
      short: 10,
    },
    batchMultiplier: null,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "openai",
    modelId: "gpt-6.2-sol",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 2,
      output: 10,
      cachedInput: 0.1,
    },
    cacheWrite: {
      short: 2.5,
    },
    batchMultiplier: null,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "openai",
    modelId: "gpt-6-luna",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.1,
      output: 0.5,
      cachedInput: 0.01,
    },
    cacheWrite: {
      short: 0.125,
    },
    batchMultiplier: null,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: "2026-12-18",
  },

  // ==========================================
  // ANTHROPIC
  // ==========================================

  {
    providerId: "anthropic",
    modelId: "claude-opus-5-5",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 4,
      output: 20,
      cachedInput: 0.2,
    },
    cacheWrite: {
      short: 5,
      long: 8,
    },
    batchMultiplier: null,
    sourceUrl: "https://docs.anthropic.com/en/docs/about-claude/pricing",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "anthropic",
    modelId: "claude-sonnet-5-5",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 2,
      output: 10,
      cachedInput: 0.1,
    },
    cacheWrite: {
      short: 2.5,
      long: 4,
    },
    batchMultiplier: null,
    sourceUrl: "https://docs.anthropic.com/en/docs/about-claude/pricing",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "anthropic",
    modelId: "claude-haiku-5-5",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.1,
      output: 0.5,
      cachedInput: 0.01,
    },
    cacheWrite: {
      short: 0.125,
      long: 0.2,
    },
    longContext: {
      threshold: 100_000,
      input: 0.5,
      output: 2.5,
      cachedInput: 0.05,
      cacheWrite: 0.625,
    },
    batchMultiplier: null,
    sourceUrl: "https://docs.anthropic.com/en/docs/about-claude/pricing",
    checkedAt: "2026-12-18",
  },

  // ==========================================
  // GOOGLE GEMINI
  // ==========================================

  {
    providerId: "google",
    modelId: "gemini-4-carbon",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 4,
      output: 20,
      cachedInput: 0.2,
    },
    batchMultiplier: null,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "google",
    modelId: "gemini-4-neon",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 3,
      output: 15,
      cachedInput: 0.15,
    },
    batchMultiplier: null,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "google",
    modelId: "gemini-4-hydrogen",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 1.5,
      output: 7.5,
      cachedInput: 0.075,
    },
    batchMultiplier: null,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: "2026-12-18",
  },

  // ==========================================
  // MISTRAL
  // ==========================================

  {
    providerId: "mistral",
    modelId: "mistral-large-4-0",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.7,
      output: 2.1,
      cachedInput: 0.07,
    },
    batchMultiplier: null,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "mistral",
    modelId: "mistral-small-2603",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.15,
      output: 0.6,
      cachedInput: 0.015,
    },
    batchMultiplier: null,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "mistral",
    modelId: "ministral-8b-2512",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.15,
      output: 0.15,
    },
    batchMultiplier: null,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: "2026-12-18",
  },

  // ==========================================
  // DEEPSEEK
  // ==========================================

  {
    providerId: "deepseek",
    modelId: "deepseek-flash",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.22,
      output: 0.66,
      cachedInput: 0.007,
    },
    scheduled: {
      offPeak: {
        input: 0.22,
        output: 0.66,
        cachedInput: 0.007,
      },
      peak: {
        input: 0.44,
        output: 1.32,
        cachedInput: 0.014,
      },
    },
    batchMultiplier: null,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "deepseek",
    modelId: "deepseek-v4-pro",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.66,
      output: 1.98,
      cachedInput: 0.022,
    },
    scheduled: {
      offPeak: {
        input: 0.66,
        output: 1.98,
        cachedInput: 0.022,
      },
      peak: {
        input: 1.32,
        output: 3.96,
        cachedInput: 0.044,
      },
    },
    batchMultiplier: null,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: "2026-12-18",
  },

    // ==========================================
    // GROQ (HOSTED OPEN-WEIGHT MODELS)
    // ==========================================

 {
    providerId: "groq",
    modelId: "openai/gpt-oss-120b",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.33,
      output: 0.71,
    },
    batchMultiplier: null,
    sourceUrl: "https://groq.com/pricing/",
    checkedAt: "2026-12-18",
  },

  {
    providerId: "groq",
    modelId: "openai/gpt-oss-20b",
    currency: "USD",
    unit: "per_1m_tokens",
    standard: {
      input: 0.17,
      output: 0.36,
    },
    batchMultiplier: null,
    sourceUrl: "https://groq.com/pricing/",
    checkedAt: "2026-12-18",
  },

];
