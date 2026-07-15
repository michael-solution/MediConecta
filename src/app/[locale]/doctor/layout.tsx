import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DoctorPortalShell } from "@/components/layout/portal-shells";

export default async function DoctorLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await requireUser(locale, ["DOCTOR"]);
  const profile = await prisma.doctorProfile.findUnique({ where: { userId: user.id } });

  if (profile?.status !== "APPROVED") {
    return <>{children}</>;
  }

  return <DoctorPortalShell>{children}</DoctorPortalShell>;
}
