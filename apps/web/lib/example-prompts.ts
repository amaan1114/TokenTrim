// Starter text for the natural-language box. Every model named here is in the API's
// MODEL_CATALOG (apps/api/src/config/models.ts), written as "Name (id)" so the
// extractor gets the exact model id.
export const EXAMPLE_PROMPTS = [
  {
    id: "support-chat",
    label: "Customer support assistant",
    summary: "500K chats on GPT-6.3 Astra",
    prompt:
      "I process 500,000 customer support requests monthly using GPT-6.3 Astra (gpt-6.3-astra) from OpenAI, with around 1,500 input tokens and 400 output tokens per request. About 60% of every prompt is the same system prompt and policy text. Quality matters but mid-tier models are fine.",
  },
  {
    id: "doc-extraction",
    label: "Invoice & document extraction",
    summary: "2M documents on Claude Sonnet 5.5",
    prompt:
      "We extract structured fields from about 2 million invoices and contracts per month with Claude Sonnet 5.5 (claude-sonnet-5-5) from Anthropic. Each call sends roughly 3,000 tokens of document plus a fixed schema prompt and returns about 250 tokens of JSON. Most of it can run overnight, and we only need it cheap and accurate.",
  },
  {
    id: "coding-agent",
    label: "Coding agent",
    summary: "120K agent runs on Claude Opus 5.5",
    prompt:
      "Our coding agent runs about 120,000 tasks a month on Claude Opus 5.5 (claude-opus-5-5) from Anthropic. Each run carries around 9,000 input tokens of repo context and tool definitions, and produces 1,800 tokens of output. Most of the context repeats between steps. We need frontier-level quality for code generation.",
  },
  {
    id: "rag-knowledge",
    label: "Internal knowledge base Q&A",
    summary: "800K questions on Gemini 4 Neon",
    prompt:
      "A RAG assistant over our internal wiki answers roughly 800,000 questions per month on Gemini 4 Neon (gemini-4-neon) from Google. Retrieved context makes the prompt about 4,500 tokens and answers are around 300 tokens. Good enough quality is fine.",
  },
  {
    id: "call-summaries",
    label: "Call & meeting summaries",
    summary: "300K summaries on DeepSeek V4 Pro",
    prompt:
      "We summarize about 300,000 sales calls each month with DeepSeek V4 Pro (deepseek-v4-pro) from DeepSeek. Transcripts average 6,000 input tokens and summaries come back at 500 tokens. Summaries are read the next morning, so most of the work is not time-sensitive. The cheapest model that still reads well is fine.",
  },
];
