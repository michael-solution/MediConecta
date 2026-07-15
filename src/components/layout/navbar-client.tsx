"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link, useRouter } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { Menu, X, LogOut, LayoutDashboard, Stethoscope, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type NavUser = { name: string; role: "PATIENT" | "DOCTOR" | "ADMIN"; avatarUrl: string | null } | null;

export function NavbarClient({ user }: { user: NavUser }) {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const dashboardHref =
    user?.role === "DOCTOR" ? "/doctor/dashboard" : user?.role === "ADMIN" ? "/admin/dashboard" : "/patient/dashboard";

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="glass-nav sticky top-0 z-40 rounded-none border-x-0 border-t-0">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-white">
          <Stethoscope className="h-6 w-6 text-amber-400" />
          MediConecta
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          <LocaleSwitcher variant="dark" />
          {user ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-3 text-sm font-medium text-white transition-colors hover:bg-white/20">
                  <Avatar src={user.avatarUrl} name={user.name} size="sm" />
                  {user.name.split(" ")[0]}
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="glass-strong z-50 w-52 overflow-hidden rounded-xl p-1 text-sm text-white shadow-2xl"
                >
                  <DropdownMenu.Item asChild>
                    <Link
                      href={dashboardHref}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 outline-none data-[highlighted]:bg-white/10"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      {t("dashboard")}
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      href={`${dashboardHref.split("/").slice(0, 2).join("/")}/profile`}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 outline-none data-[highlighted]:bg-white/10"
                    >
                      {t("profile")}
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className="my-1 h-px bg-white/10" />
                  <DropdownMenu.Item
                    onClick={handleLogout}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-red-300 outline-none data-[highlighted]:bg-red-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {t("logout")}
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-white/90 hover:text-white">
                {t("login")}
              </Link>
              <Link href="/register">
                <Button size="sm" variant="accent">
                  {t("register")}
                </Button>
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
                <Button variant="outline" className="w-full">
                  {t("login")}
                </Button>
              </Link>
              <Link href="/register" className="flex-1">
                <Button variant="accent" className="w-full">
                  {t("register")}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
