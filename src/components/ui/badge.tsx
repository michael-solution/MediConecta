import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variants = {
  brand: "bg-brand-400/15 text-brand-200 ring-brand-300/30",
  success: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30",
  warning: "bg-amber-400/15 text-amber-300 ring-amber-400/30",
  danger: "bg-red-400/15 text-red-300 ring-red-400/30",
  neutral: "bg-white/10 text-white/70 ring-white/20",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: keyof typeof variants }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
