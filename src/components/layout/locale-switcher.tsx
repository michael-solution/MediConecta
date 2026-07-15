"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { Globe } from "lucide-react";

export function LocaleSwitcher({ variant = "light" }: { variant?: "light" | "dark" }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function onChange(nextLocale: string) {
    router.replace(pathname as never, { locale: nextLocale });
  }

  return (
    <div
      className={
        "inline-flex items-center gap-1 rounded-full border p-0.5 text-xs font-medium " +
        (variant === "dark"
          ? "border-white/20 text-white"
          : "border-slate-200 text-brand-900")
      }
    >
      <Globe className="ml-1.5 h-3.5 w-3.5 opacity-70" />
      {routing.locales.map((loc) => (
        <button
          key={loc}
          onClick={() => onChange(loc)}
          aria-current={locale === loc}
          className={
            "rounded-full px-2 py-1 uppercase transition-colors " +
            (locale === loc
              ? variant === "dark"
                ? "bg-white text-brand-900"
                : "bg-brand-600 text-white"
              : "opacity-70 hover:opacity-100")
          }
        >
          {loc}
        </button>
      ))}
    </div>
  );
}
