import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Marquee({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("group relative overflow-hidden", className)}>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#060d24] to-transparent sm:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#060d24] to-transparent sm:w-32" />
      <div className="animate-marquee flex w-max gap-6">
        {children}
        {children}
      </div>
    </div>
  );
}
