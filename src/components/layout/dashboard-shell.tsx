"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
}

export function DashboardShell({
  navItems,
  portalLabel,
  children,
}: {
  navItems: DashboardNavItem[];
  portalLabel: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);

  const NavLinks = () => (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-brand-600 text-white" : "text-brand-950 hover:bg-brand-50"
            )}
          >
            <item.Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 px-4 py-6 md:block">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          {portalLabel}
        </p>
        <NavLinks />
      </aside>

      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 md:hidden">
        <p className="text-sm font-semibold text-brand-950">{portalLabel}</p>
        <button onClick={() => setOpen((v) => !v)} aria-label={t("toggleMenu")}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-x-0 top-[7.5rem] z-30 border-b border-slate-200 bg-white px-4 py-3 shadow-lg md:hidden">
          <NavLinks />
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
