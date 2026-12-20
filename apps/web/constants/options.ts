import type { QualityRequirement, TaskType } from "@/types/api";

/** Labels for the enum values the API accepts. */
export const TASK_TYPES: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat & support" },
  { value: "classification_extraction", label: "Classification & extraction" },
  { value: "summarization", label: "Summarization" },
  { value: "code_generation", label: "Code generation" },
  { value: "rag_qa", label: "RAG question answering" },
  { value: "agentic", label: "Agentic workflows" },
];

export const QUALITY_LEVELS: { value: QualityRequirement; label: string; hint: string }[] = [
  { value: "must_stay_frontier", label: "Frontier only", hint: "Quality is the product. Stay on top-tier models." },
  { value: "good_enough", label: "Good enough", hint: "Strong mid-tier results are acceptable." },
  { value: "cheapest_that_works", label: "Cheapest that works", hint: "Optimize for cost. Small models are fine." },
];
