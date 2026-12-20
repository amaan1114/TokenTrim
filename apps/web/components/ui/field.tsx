import { cn } from "@/utils/cn";

interface FieldProps {
  label: string;
  htmlFor: string;
  description?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, description, error, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs text-alarm">
          {error}
        </p>
      ) : description ? (
        <p id={`${htmlFor}-desc`} className="text-xs text-ink-3">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export const controlClass =
  "h-10 w-full rounded-control border border-rule-strong bg-surface px-3 text-sm text-ink " +
  "placeholder:text-ink-3 transition-[border-color,box-shadow] duration-150 " +
  "hover:border-ink-3 focus-visible:border-trim focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-trim/15 " +
  "aria-[invalid=true]:border-alarm aria-[invalid=true]:ring-alarm/10";
