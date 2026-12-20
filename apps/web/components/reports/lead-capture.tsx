"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { errorMessage } from "@/utils/errors";
import { createLead } from "@/lib/api/leads";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { leadFormSchema, type LeadFormValues } from "@/validations/lead";

/** Submits POST /api/leads. The API stores the lead and emails the report link. */
export function LeadCapture({ reportId }: { reportId: string }) {
  const toast = useToast();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({ resolver: zodResolver(leadFormSchema), defaultValues: { email: "" } });

  async function onSubmit(values: LeadFormValues) {
    setServerError(null);
    const parsed = leadFormSchema.parse(values);
    try {
      await createLead({ reportId, ...parsed });
      setSentTo(parsed.email);
      toast("Report link sent");
    } catch (e) {
      setServerError(errorMessage(e));
    }
  }

  if (sentTo) {
    return (
      <div className="flex items-start gap-3 rounded-panel border border-trim/20 bg-trim-soft p-6 print:hidden" role="status">
        <Check className="mt-0.5 size-5 text-trim" />
        <div>
          <p className="text-[15px] font-semibold text-trim-ink">Report link sent</p>
          <p className="mt-0.5 text-sm text-trim-ink/80">We emailed the link to {sentTo}.</p>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="rounded-panel border border-rule bg-surface p-6 print:hidden">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-control border border-rule bg-paper text-ink">
          <Mail className="size-[18px]" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-[15px] font-semibold text-ink">Email me this report</h2>
          <p className="mt-0.5 text-sm text-ink-3">We will send you a link to this report.</p>
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="lead-email" error={errors.email?.message} className="sm:col-span-2">
          <Input
            id="lead-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "lead-email-error" : undefined}
            {...register("email")}
          />
        </Field>
        <Field label="Company (optional)" htmlFor="lead-company">
          <Input id="lead-company" autoComplete="organization" {...register("company")} />
        </Field>
        <Field label="Role (optional)" htmlFor="lead-role">
          <Input id="lead-role" autoComplete="organization-title" {...register("role")} />
        </Field>
        <Field label="Monthly LLM spend (optional)" htmlFor="lead-spend" className="sm:col-span-2">
          <Input id="lead-spend" placeholder="e.g. $5k–$20k" {...register("spendBand")} />
        </Field>
      </div>
      {serverError ? (
        <p role="alert" className="mt-4 rounded-control border border-alarm/20 bg-alarm-soft px-3 py-2 text-sm text-alarm">
          {serverError}
        </p>
      ) : null}
      <Button type="submit" className="mt-5" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send report link"}
      </Button>
    </form>
  );
}
