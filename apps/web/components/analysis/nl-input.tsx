"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { EXAMPLE_PROMPTS } from "@/lib/example-prompts";
import { cn } from "@/utils/cn";
import { nlPromptSchema } from "@/validations/workload";

const PLACEHOLDER =
  "Describe your LLM workload. For example, I process 500,000 customer support requests monthly using GPT models, with around 1,500 input tokens and 400 output tokens per request...";

export function NaturalLanguageInput({ onSubmit }: { onSubmit: (text: string) => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeExample, setActiveExample] = useState<string | null>(null);

  function submit() {
    const parsed = nlPromptSchema.safeParse(text);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Describe your workload.");
      return;
    }
    setError(null);
    onSubmit(parsed.data);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <label htmlFor={id} className="sr-only">
        Describe your LLM workload
      </label>
      <div
        className={cn(
          "rounded-panel border bg-surface transition-[border-color,box-shadow] duration-150",
          "focus-within:border-trim focus-within:ring-[3px] focus-within:ring-trim/15",
          error ? "border-alarm" : "border-rule-strong",
        )}
      >
        <textarea
          id={id}
          value={text}
          rows={7}
          maxLength={4000}
          placeholder={PLACEHOLDER}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help`}
          onChange={(e) => {
            setText(e.target.value);
            setActiveExample(null);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
          }}
          className="block w-full resize-none rounded-panel bg-transparent px-5 pb-2 pt-5 text-[15px] leading-relaxed text-ink placeholder:text-ink-3 focus:outline-none"
        />
        <div className="flex items-center justify-between gap-3 px-3 pb-3 pl-5">
          <p id={`${id}-help`} className={cn("text-xs", error ? "text-alarm" : "text-ink-3")} role={error ? "alert" : undefined}>
            {error ?? (
              <>
                Mention volume, token sizes, task and quality needs.{" "}
                <span className="hidden sm:inline">⌘ + Enter to submit.</span>
              </>
            )}
          </p>
          <div className="flex items-center gap-3">
            <span className="num hidden text-xs text-ink-3 sm:inline">{text.length} / 4000</span>
            <Button onClick={submit}>
              Analyze workload
              <ArrowRight />
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <p className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
          <Sparkles className="size-3.5 text-trim" />
          Start from an example
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {EXAMPLE_PROMPTS.map((ex) => {
            const active = activeExample === ex.id;
            return (
              <li key={ex.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setText(ex.prompt);
                    setActiveExample(ex.id);
                    setError(null);
                  }}
                  className={cn(
                    "w-full rounded-control border px-4 py-3 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98]",
                    active
                      ? "border-ink bg-surface"
                      : "border-rule bg-surface/60 hover:border-rule-strong hover:bg-surface",
                  )}
                >
                  <span className="block text-sm font-medium text-ink">{ex.label}</span>
                  <span className="mt-0.5 block text-xs text-ink-3">{ex.summary}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
