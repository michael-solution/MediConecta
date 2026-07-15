import { requireUser } from "@/lib/auth";
import { PatientPortalShell } from "@/components/layout/portal-shells";

export default async function PatientLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  await requireUser(locale, ["PATIENT"]);

  return <PatientPortalShell>{children}</PatientPortalShell>;
}
