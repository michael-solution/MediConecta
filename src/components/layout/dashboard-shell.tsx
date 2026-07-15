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
              "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
            )}
          >
            {active && (
              <span className="absolute inset-y-1 left-0 w-1 rounded-full bg-gradient-to-b from-brand-400 to-amber-400" />
            )}
            <item.Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full">
      <aside className="glass fixed left-0 top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto rounded-none border-y-0 border-l-0 px-4 py-6 md:block">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-white/40">{portalLabel}</p>
        <NavLinks />
      </aside>

      <div className="glass flex items-center justify-between rounded-none border-x-0 border-t-0 px-4 py-3 md:hidden">
        <p className="text-sm font-semibold text-white">{portalLabel}</p>
        <button onClick={() => setOpen((v) => !v)} aria-label={t("toggleMenu")} className="text-white/80">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="glass-nav fixed inset-x-0 top-[7.5rem] z-30 rounded-none border-x-0 px-4 py-3 md:hidden">
          <NavLinks />
        </div>
      )}

      <main className="min-w-0 px-4 py-8 sm:px-6 md:ml-64 md:px-6 lg:px-8">{children}</main>
    </div>
  );
}
