import { requireUser } from "@/lib/auth";
import { AdminPortalShell } from "@/components/layout/portal-shells";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireUser(locale, ["ADMIN"]);

  return <AdminPortalShell>{children}</AdminPortalShell>;
}
