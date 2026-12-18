
export type ModelTier = "flagship" | "mid" | "small";

export interface Model {
  id: string;
  name: string;
  tier: ModelTier;
  description: string;
}

export interface ModelProvider {
  id: string;
  name: string;
  models: Model[];
}

export const MODEL_CATALOG: ModelProvider[] = [
  {
    id: "openai",
    name: "OpenAI",
    models: [
      {
        id: "gpt-6.3-astra",
        name: "GPT-6.3 Astra",
        tier: "flagship",
        description: "Advanced reasoning and complex coding",
      },
      {
        id: "gpt-6.2-sol",
        name: "GPT-6.2 Sol",
        tier: "mid",
        description: "General-purpose work and coding",
      },
      {
        id: "gpt-6-luna",
        name: "GPT-6 Luna",
        tier: "small",
        description: "High-volume, cost-sensitive workloads",
      },
    ],
  },
  {
    id: "anthropic",
    name: "Anthropic",
    models: [
      {
        id: "claude-opus-5-5",
        name: "Claude Opus 5.5",
        tier: "flagship",
        description: "Advanced reasoning and agentic tasks",
      },
      {
        id: "claude-sonnet-5-5",
        name: "Claude Sonnet 5.5",
        tier: "mid",
        description: "Balanced reasoning and coding",
      },
      {
        id: "claude-haiku-5-5",
        name: "Claude Haiku 5.5",
        tier: "small",
        description: "Fast classification and extraction",
      },
    ],
  },
  {
    id: "google",
    name: "Google Gemini",
    models: [{

        id: "gemini-4-carbon",
        name: "Gemini 4 Carbon",
        tier: "flagship",
        description: "Advanced reasoning and complex tasks",
      },
      {
        id: "gemini-4-neon",
        name: "Gemini 4 Neon",
        tier: "mid",
        description: "Balanced performance and speed",
      },
      {
        id: "gemini-4-hydrogen",
        name: "Gemini 4 Hydrogen",
        tier: "small",
        description: "Fast, lightweight workloads",
      },
    ],
  },
  {
    id: "mistral",
    name: "Mistral",
    models: [
      {
        id: "mistral-large-4-0",
        name: "Mistral Large 4",
        tier: "flagship",
        description: "Advanced coding and agentic reasoning",
      },
       {
        id: "mistral-small-2603",
        name: "Mistral Small 4",
        tier: "mid",
        description: "Efficient general-purpose workloads",
      },
      {
        id: "ministral-8b-2512",
        name: "Ministral 3 (8B)",
        tier: "small",
        description: "Lightweight, cost-efficient workloads",
      },
     
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    models: [
      {
        id: "deepseek-v4-pro",
        name: "DeepSeek V4 Pro",
        tier: "flagship",
        description: "Advanced reasoning and complex tasks",
      },
      {
        id: "deepseek-flash",
        name: "DeepSeek V4.1 Flash",
        tier: "small",
        description: "Cost-efficient high-volume workloads",
      },
    ],
  },
  {
    id: "groq",
    name: "Groq",
    models: [
      {
        id: "openai/gpt-oss-120b",
        name: "GPT-OSS 120B",
        tier: "flagship",
        description: "Large hosted open-weight reasoning model",
      },
      {
        id: "openai/gpt-oss-20b",
        name: "GPT OSS 20B",
        tier: "small",
        description: "Smaller open-weight model optimized for fast and cost-efficient inference.",
      },
      {
        id: "llama-3.3-70b-versatile",
        name: "Llama 3.3 70B",
        tier: "mid",
        description: "General-purpose open-weight model",
      },
      {
        id: "llama-3.1-8b-instant",
        name: "Llama 3.1 8B",
        tier: "small",
        description: "Fast, lightweight open-weight model",
      },
    ],
  },
];
