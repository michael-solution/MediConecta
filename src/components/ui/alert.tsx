import type { HTMLAttributes } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  success: { classes: "bg-emerald-400/10 text-emerald-200 ring-emerald-400/25", Icon: CheckCircle2 },
  error: { classes: "bg-red-400/10 text-red-200 ring-red-400/25", Icon: AlertCircle },
  info: { classes: "bg-brand-400/10 text-brand-100 ring-brand-300/25", Icon: Info },
};

export function Alert({
  className,
  variant = "info",
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: keyof typeof variants }) {
  const { classes, Icon } = variants[variant];
  return (
    <div
      role="alert"
      className={cn("flex items-start gap-2.5 rounded-xl p-3.5 text-sm ring-1 ring-inset backdrop-blur-sm", classes, className)}
      {...props}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
