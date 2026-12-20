import { forwardRef } from "react";
import { cn } from "@/utils/cn";
import { controlClass } from "./field";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  suffix?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, suffix, ...props },
  ref,
) {
  return (
    <div className="relative">
      <input
        ref={ref}
        className={cn(controlClass, "num", suffix && "pr-16", className)}
        {...props}
      />
      {suffix ? (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-ink-3">
          {suffix}
        </span>
      ) : null}
    </div>
  );
});
