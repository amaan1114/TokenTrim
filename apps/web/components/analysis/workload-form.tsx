"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, LoaderCircle, RotateCcw } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { CatalogProvider, ProviderId, Workload } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useModelCatalog } from "@/hooks/use-model-catalog";
import { QUALITY_LEVELS, TASK_TYPES } from "@/constants/options";
import { workloadFormSchema, type WorkloadFormValues } from "@/validations/workload";
import { FormSection } from "./form-section";
import { ModelSelector } from "./model-selector";
import { ProviderSelector } from "./provider-selector";

function buildDefaults(providers: CatalogProvider[]): WorkloadFormValues {
  const provider = providers.find((p) => p.id === "openai") ?? providers[0]!;
  const model = provider.models.find((m) => m.tier === "mid") ?? provider.models[0]!;
  return {
    provider: provider.id as ProviderId,
    model: model.id,
    requestsPerMonth: 250_000,
    avgInputTokens: 1200,
    avgOutputTokens: 350,
    taskType: "chat",
    qualityRequirement: "good_enough",
    cacheablePrefixPercent: 40,
    batchEligiblePercent: 10,
  };
}

function toWorkload(v: WorkloadFormValues): Workload {
  return {
    provider: v.provider,
    model: v.model,
    requestsPerMonth: v.requestsPerMonth,
    avgInputTokens: v.avgInputTokens,
    avgOutputTokens: v.avgOutputTokens,
    taskType: v.taskType,
    qualityRequirement: v.qualityRequirement,
    cacheablePrefixShare: v.cacheablePrefixPercent / 100,
    batchEligibleShare: v.batchEligiblePercent / 100,
  };
}

export function WorkloadForm({ onSubmit }: { onSubmit: (w: Workload) => void }) {
  const { state, retry } = useModelCatalog();

  if (state.status === "loading") {
    return (
      <div role="status" className="flex items-center gap-3 py-16 text-sm text-ink-3">
        <LoaderCircle className="size-4 animate-spin" /> Loading providers and models…
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div className="max-w-md rounded-panel border border-alarm/20 bg-alarm-soft p-5">
        <p role="alert" className="text-sm text-alarm">
          {state.message}
        </p>
        <Button size="sm" className="mt-3" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  }
  return <FormBody providers={state.providers} onSubmit={onSubmit} />;
}

function FormBody({ providers, onSubmit }: { providers: CatalogProvider[]; onSubmit: (w: Workload) => void }) {
  const defaults = buildDefaults(providers);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WorkloadFormValues>({
    resolver: zodResolver(workloadFormSchema),
    defaultValues: defaults,
    mode: "onTouched",
  });

  const provider = useWatch({ control, name: "provider" });
  const model = useWatch({ control, name: "model" });
  const models = providers.find((p) => p.id === provider)?.models ?? [];
  const selected = models.find((m) => m.id === model);

  const err = (name: keyof WorkloadFormValues) => errors[name]?.message;
  const aria = (name: keyof WorkloadFormValues, hasDesc = true) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : hasDesc ? `${name}-desc` : undefined,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => onSubmit(toWorkload(v)))}
      className="grid items-start gap-10 lg:grid-cols-[1fr_17rem]"
    >
      <div>
        <FormSection index="01" title="Provider & model" description="What you call today.">
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-[13px] font-medium text-ink">Provider</span>
            <Controller
              control={control}
              name="provider"
              render={({ field }) => (
                <ProviderSelector
                  providers={providers}
                  value={field.value}
                  onChange={(id) => {
                    field.onChange(id);
                    const next = providers.find((p) => p.id === id)?.models ?? [];
                    const first = next.find((m) => m.tier === "mid") ?? next[0];
                    setValue("model", first?.id ?? "", { shouldValidate: true });
                  }}
                />
              )}
            />
          </div>
          <Field
            label="Model"
            htmlFor="model"
            description={selected?.description}
            error={err("model")}
            className="sm:col-span-2"
          >
            <ModelSelector id="model" models={models} {...register("model")} {...aria("model")} />
          </Field>
        </FormSection>

        <FormSection index="02" title="Volume & tokens" description="Averages per request over a typical month.">
          <Field
            label="Requests per month"
            htmlFor="requestsPerMonth"
            description="API calls, not users."
            error={err("requestsPerMonth")}
            className="sm:col-span-2"
          >
            <Input
              id="requestsPerMonth"
              type="number"
              inputMode="numeric"
              min={1}
              suffix="req / mo"
              {...register("requestsPerMonth", { valueAsNumber: true })}
              {...aria("requestsPerMonth")}
            />
          </Field>
          <Field
            label="Average input tokens"
            htmlFor="avgInputTokens"
            description="Prompt, context and history."
            error={err("avgInputTokens")}
          >
            <Input
              id="avgInputTokens"
              type="number"
              inputMode="numeric"
              min={0}
              suffix="tokens"
              {...register("avgInputTokens", { valueAsNumber: true })}
              {...aria("avgInputTokens")}
            />
          </Field>
          <Field
            label="Average output tokens"
            htmlFor="avgOutputTokens"
            description="Generated response length."
            error={err("avgOutputTokens")}
          >
            <Input
              id="avgOutputTokens"
              type="number"
              inputMode="numeric"
              min={0}
              suffix="tokens"
              {...register("avgOutputTokens", { valueAsNumber: true })}
              {...aria("avgOutputTokens")}
            />
          </Field>
        </FormSection>

        <FormSection index="03" title="Task & quality" description="Decides which models are fair replacements.">
          <Field label="Task type" htmlFor="taskType" error={err("taskType")}>
            <Select id="taskType" {...register("taskType")} {...aria("taskType", false)}>
              {TASK_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>
          <Controller
            control={control}
            name="qualityRequirement"
            render={({ field }) => (
              <Field
                label="Quality requirement"
                htmlFor="qualityRequirement"
                description={QUALITY_LEVELS.find((q) => q.value === field.value)?.hint}
                error={err("qualityRequirement")}
              >
                <Select
                  id="qualityRequirement"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  aria-describedby="qualityRequirement-desc"
                >
                  {QUALITY_LEVELS.map((q) => (
                    <option key={q.value} value={q.value}>
                      {q.label}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          />
        </FormSection>

        <FormSection index="04" title="Optimization levers" description="How much of your traffic can be cached or deferred.">
          <Controller
            control={control}
            name="cacheablePrefixPercent"
            render={({ field }) => (
              <Field
                label="Cacheable prefix share"
                htmlFor="cacheablePrefixPercent"
                description="Share of each prompt that is identical across requests, like system prompts and schemas."
                className="sm:col-span-2"
              >
                <Slider
                  id="cacheablePrefixPercent"
                  value={field.value}
                  onChange={field.onChange}
                  aria-describedby="cacheablePrefixPercent-desc"
                />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="batchEligiblePercent"
            render={({ field }) => (
              <Field
                label="Batch-eligible share"
                htmlFor="batchEligiblePercent"
                description="Share of requests that can wait hours for a result, like nightly jobs and backfills."
                className="sm:col-span-2"
              >
                <Slider
                  id="batchEligiblePercent"
                  value={field.value}
                  onChange={field.onChange}
                  aria-describedby="batchEligiblePercent-desc"
                />
              </Field>
            )}
          />
        </FormSection>
      </div>

      <aside className="lg:sticky lg:top-24">
        <div className="rounded-panel border border-rule bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-3">Ready to analyze</p>
          <p className="mt-2 text-sm text-ink-2">
            We run your workload through the cost engine and build a report from the result.
          </p>
          <Button type="submit" size="lg" className="mt-5 w-full" disabled={isSubmitting}>
            Generate report
            <ArrowRight />
          </Button>
          <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => reset(defaults)}>
            <RotateCcw />
            Reset to defaults
          </Button>
        </div>
      </aside>
    </form>
  );
}
