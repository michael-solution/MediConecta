import type { HTMLAttributes } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  success: { classes: "bg-emerald-50 text-emerald-800 ring-emerald-600/20", Icon: CheckCircle2 },
  error: { classes: "bg-red-50 text-red-800 ring-red-600/20", Icon: AlertCircle },
  info: { classes: "bg-brand-50 text-brand-800 ring-brand-600/20", Icon: Info },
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
      className={cn("flex items-start gap-2.5 rounded-lg p-3.5 text-sm ring-1 ring-inset", classes, className)}
      {...props}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
