
export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarization"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export interface TaskModelTiers {
  must_stay_frontier: string[];
  good_enough: string[];
  cheapest_that_works: string[];
}

export type ModelTierConfig = Record<TaskType, TaskModelTiers>;

export const MODEL_TIERS: ModelTierConfig = {
  chat: {
    must_stay_frontier: [
      "gpt-6.3-astra",
      "gemini-4-neon",
      "gemini-4-carbon",
      "claude-opus-5-5",
    ],
    good_enough: [
      "gpt-6.2-sol",
      "claude-sonnet-5-5",
      "deepseek-v4-pro",
      "mistral-large-4-0",
    ],
    cheapest_that_works: [
      "gemini-4-hydrogen",
      "deepseek-flash",
      "claude-haiku-5-5",
      "gpt-6-luna",
      "mistral-small-2603",
      "openai/gpt-oss-20b",
      "ministral-8b-2512",
    ],
  },

  classification_extraction: {
    must_stay_frontier: [
      "gpt-6.3-astra",
      "gemini-4-neon",
      "claude-opus-5-5",
    ],
    good_enough: [
      "gpt-6.2-sol",
      "claude-sonnet-5-5",
      "gemini-4-hydrogen",
      "deepseek-flash",
    ],
    cheapest_that_works: [
      "claude-haiku-5-5",
      "gpt-6-luna",
      "mistral-small-2603",
      "ministral-8b-2512",
      "openai/gpt-oss-20b",
    ],
  },

  summarization: {
    must_stay_frontier: [
      "gpt-6.3-astra",
      "gemini-4-neon",
      "gemini-4-carbon",
      "claude-opus-5-5",
    ],
    good_enough: [
      "gpt-6.2-sol",
      "claude-sonnet-5-5",
      "gemini-4-hydrogen",
      "deepseek-v4-pro",
    ],
    cheapest_that_works: [
      "deepseek-flash",
      "claude-haiku-5-5",
      "gpt-6-luna",
      "mistral-small-2603",
      "ministral-8b-2512",
      "openai/gpt-oss-20b",
    ],
  },

  code_generation: {
    must_stay_frontier: [
      "gpt-6.3-astra",
      "gemini-4-neon",
      "claude-opus-5-5",
    ],
    good_enough: [
      "gpt-6.2-sol",
      "claude-sonnet-5-5",
      "gemini-4-carbon",
      "mistral-large-4-0",
      "deepseek-v4-pro",
      "openai/gpt-oss-120b",
    ],
    cheapest_that_works: [
      "deepseek-flash",
      "gemini-4-hydrogen",
      "openai/gpt-oss-20b",
      "mistral-small-2603",
      "gpt-6-luna",
    ],
  },

  rag_qa: {
    must_stay_frontier: [
      "gpt-6.3-astra",
      "gemini-4-neon",
      "gemini-4-carbon",
      "claude-opus-5-5",
    ],
    good_enough: [
      "gpt-6.2-sol",
      "claude-sonnet-5-5",
      "gemini-4-hydrogen",
      "deepseek-v4-pro",
      "mistral-large-4-0",
    ],
    cheapest_that_works: [
      "deepseek-flash",
      "claude-haiku-5-5",
      "gpt-6-luna",
      "mistral-small-2603",
      "openai/gpt-oss-20b",
    ],
  },

  agentic: {
    must_stay_frontier: [
      "gpt-6.3-astra",
      "gemini-4-neon",
      "claude-opus-5-5",
    ],
    good_enough: [
      "gpt-6.2-sol",
      "claude-sonnet-5-5",
      "gemini-4-carbon",
      "mistral-large-4-0",
      "deepseek-v4-pro",
      "openai/gpt-oss-120b",
    ],
    cheapest_that_works: [
      "deepseek-flash",
      "gemini-4-hydrogen",
      "openai/gpt-oss-20b",
    ],
  },
};
