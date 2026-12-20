import { CircleAlert, SearchX } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";

export function ReportSkeleton() {
  const bar = "rounded-control bg-sunken [background-image:linear-gradient(90deg,transparent,rgb(255_255_255/0.6),transparent)] [background-size:200%_100%] animate-[shimmer_1.6s_linear_infinite]";
  return (
    <div role="status" aria-label="Loading report" className="space-y-8">
      <div className="space-y-3">
        <div className={`${bar} h-4 w-32`} />
        <div className={`${bar} h-9 w-2/3 max-w-md`} />
      </div>
      <div className={`${bar} h-64 w-full rounded-panel`} />
      <div className={`${bar} h-80 w-full rounded-panel`} />
      <div className="grid gap-5 md:grid-cols-2">
        <div className={`${bar} h-56 rounded-panel`} />
        <div className={`${bar} h-56 rounded-panel`} />
      </div>
      <span className="sr-only">Loading report…</span>
    </div>
  );
}

export function ReportNotFound() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-rule bg-surface text-ink-3">
        <SearchX className="size-5" />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-ink">Report not found</h1>
      <p className="mt-2 text-[15px] text-ink-2">
        This report does not exist or the link is incomplete. Check the address, or start a new analysis.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
        <ButtonLink href="/analyze">Start a new analysis</ButtonLink>
      </div>
    </div>
  );
}

export function ReportError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-alarm/20 bg-alarm-soft text-alarm">
        <CircleAlert className="size-5" />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-ink">Could not load the report</h1>
      <p className="mt-2 text-[15px] text-ink-2">{message}</p>
      <div className="mt-7 flex justify-center gap-2">
        <Button onClick={onRetry}>Try again</Button>
        <ButtonLink href="/analyze" variant="secondary">
          New analysis
        </ButtonLink>
      </div>
    </div>
  );
}
