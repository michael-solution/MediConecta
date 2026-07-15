"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { Menu, X, LogOut, LayoutDashboard, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";

type NavUser = { name: string; role: "PATIENT" | "DOCTOR" | "ADMIN" } | null;

export function NavbarClient({ user }: { user: NavUser }) {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardHref =
    user?.role === "DOCTOR" ? "/doctor/dashboard" : user?.role === "ADMIN" ? "/admin/dashboard" : "/patient/dashboard";

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const links = [
    { href: "/doctors", label: t("findDoctors") },
    { href: "/#how-it-works", label: t("howItWorks") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-950/95 backdrop-blur supports-[backdrop-filter]:bg-brand-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-white">
          <Stethoscope className="h-6 w-6 text-brand-300" />
          MediConecta
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-white/80 transition-colors hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LocaleSwitcher variant="dark" />
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20"
              >
                <LayoutDashboard className="h-4 w-4" />
                {user.name.split(" ")[0]}
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <Link
                    href={dashboardHref}
                    className="block px-4 py-2 text-sm text-brand-950 hover:bg-brand-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    {t("dashboard")}
                  </Link>
                  <Link
                    href={`${dashboardHref.split("/").slice(0, 2).join("/")}/profile`}
                    className="block px-4 py-2 text-sm text-brand-950 hover:bg-brand-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    {t("profile")}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {t("logout")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-white/90 hover:text-white">
                {t("login")}
              </Link>
              <Link href="/register">
                <Button size="sm">{t("register")}</Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="text-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={tCommon("toggleMenu")}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <div className={cn("border-t border-white/10 md:hidden", open ? "block" : "hidden")}>
        <div className="space-y-1 px-4 py-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-2">
            <LocaleSwitcher variant="dark" />
          </div>
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
                onClick={() => setOpen(false)}
              >
                {t("dashboard")}
              </Link>
              <button
                onClick={handleLogout}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-300 hover:bg-white/10"
              >
                {t("logout")}
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="flex-1">
                <Button variant="outline" className="w-full bg-transparent text-white">
                  {t("login")}
                </Button>
              </Link>
              <Link href="/register" className="flex-1">
                <Button className="w-full">{t("register")}</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
