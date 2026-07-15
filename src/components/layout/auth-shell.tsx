import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AuthShell({
  children,
  maxWidth = "md",
}: {
  children: ReactNode;
  maxWidth?: "md" | "2xl";
}) {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-16">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-1/3 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-red-500/10 blur-3xl" />
      <div className={cn("relative w-full", maxWidth === "2xl" ? "max-w-2xl" : "max-w-md")}>{children}</div>
    </div>
  );
}

export function AuthHeader({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="mb-8 text-center">
      <div className="glass mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">{icon}</div>
      <h1 className="mt-4 text-2xl font-bold text-white">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-white/60">{subtitle}</p>}
    </div>
  );
}
