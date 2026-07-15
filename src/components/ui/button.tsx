import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const variants = {
  primary:
    "bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-lg shadow-brand-950/40 hover:from-brand-400 hover:to-brand-500 focus-visible:outline-brand-400",
  secondary: "glass text-white hover:bg-white/10 focus-visible:outline-white/40",
  accent:
    "bg-gradient-to-b from-amber-400 to-amber-500 text-brand-950 shadow-lg shadow-amber-900/30 hover:from-amber-300 hover:to-amber-400 focus-visible:outline-amber-300",
  outline:
    "border border-white/25 bg-white/5 text-white hover:bg-white/10 focus-visible:outline-white/40",
  ghost: "text-white/90 hover:bg-white/10 focus-visible:outline-white/40",
  danger:
    "bg-gradient-to-b from-red-500 to-red-600 text-white shadow-lg shadow-red-950/40 hover:from-red-400 hover:to-red-500 focus-visible:outline-red-400",
};

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]",
          variants[variant],
          sizes[size],
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
