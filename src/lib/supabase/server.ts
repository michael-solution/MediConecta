import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

/** Server-side Supabase client bound to the current request's cookies (RSC/route handlers/server actions). */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component with no mutable cookie store; middleware refresh covers this.
        }
      },
    },
  });
}

/** One-off, cookie-less client used for server-side signUp() calls (triggers Supabase's built-in emails). */
export function createAnonClient() {
  return createSupabaseJsClient(supabaseUrl, supabaseKey);
}

/** Admin client using the service role key — bypasses RLS. Server-only, never expose to the client. */
export function createAdminClient() {
  const serviceRoleKey = process.env.SERVICE_ROLE_KEY!;
  return createServerClient(supabaseUrl, serviceRoleKey, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {},
    },
  });
}
