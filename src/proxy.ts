import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/middleware";

const intlMiddleware = createMiddleware(routing);

type Role = "PATIENT" | "DOCTOR" | "ADMIN";

function roleHome(role: Role | undefined, locale: string) {
  switch (role) {
    case "DOCTOR":
      return `/${locale}/doctor/dashboard`;
    case "ADMIN":
      return `/${locale}/admin/dashboard`;
    default:
      return `/${locale}/patient/dashboard`;
  }
}

export default async function proxy(request: NextRequest) {
  const intlResponse = intlMiddleware(request);
  const { user, response } = await updateSession(request, intlResponse);

  const pathname = request.nextUrl.pathname;
  const segments = pathname.split("/").filter(Boolean);
  const locale = routing.locales.includes(segments[0] as (typeof routing.locales)[number])
    ? segments[0]
    : routing.defaultLocale;
  const section = segments[1];

  const role = user?.user_metadata?.role as Role | undefined;
  const doctorStatus = user?.user_metadata?.doctorStatus as
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | undefined;

  const protectedSections: Record<string, Role> = {
    patient: "PATIENT",
    doctor: "DOCTOR",
    admin: "ADMIN",
  };

  const authPages = ["login", "register", "forgot-password", "reset-password"];

  if (section && protectedSections[section]) {
    if (!user) {
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (role !== protectedSections[section]) {
      return NextResponse.redirect(new URL(roleHome(role, locale), request.url));
    }

    if (
      section === "doctor" &&
      doctorStatus !== "APPROVED" &&
      segments[2] !== "pending-approval"
    ) {
      return NextResponse.redirect(new URL(`/${locale}/doctor/pending-approval`, request.url));
    }
  }

  if (user && section && authPages.includes(section)) {
    return NextResponse.redirect(new URL(roleHome(role, locale), request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
