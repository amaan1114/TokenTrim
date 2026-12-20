import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ReportPreview } from "./report-preview";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-rule">
      <div aria-hidden className="ledger-lines pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pb-28 lg:pt-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-rule bg-surface px-3 py-1 text-xs font-medium text-ink-2">
            <span className="size-1.5 rounded-full bg-trim" />
            LLM cost optimization
          </p>
          <h1 className="mt-6 text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4rem]">
            Your LLM bill has slack. We find it.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
            Describe your workload and TokenTrim prices it against every major provider, then shows the
            cheaper model, the cacheable prompt prefix and the batch jobs hiding in your spend.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/analyze" size="lg">
              Analyze Your Workload
              <ArrowRight />
            </ButtonLink>
            <ButtonLink href="/#how-it-works" variant="secondary" size="lg">
              See How It Works
            </ButtonLink>
          </div>
          <p className="mt-5 text-sm text-ink-3">No signup. Takes about a minute.</p>
        </div>
        <div className="lg:pl-4">
          <ReportPreview />
        </div>
      </div>
    </section>
  );
}
