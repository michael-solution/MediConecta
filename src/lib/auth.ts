import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import type { Role, User } from "@prisma/client";

/** Resolves the current Supabase session and matching Prisma profile row. Returns null when signed out. */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  return prisma.user.findUnique({ where: { id: authUser.id } });
}

/** Requires an authenticated user with one of the given roles, redirecting to login/home otherwise. */
export async function requireUser(locale: string, roles?: Role[]): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  if (roles && !roles.includes(user.role)) {
    redirect(`/${locale}`);
  }

  return user;
}
