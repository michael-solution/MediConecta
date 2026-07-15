import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { CalendarDays, Stethoscope } from "lucide-react";

export default async function PatientDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser(locale, ["PATIENT"]);
  const t = await getTranslations({ locale, namespace: "patientPortal.dashboard" });
  const tAppt = await getTranslations({ locale, namespace: "patientPortal.appointments" });

  const upcoming = await prisma.appointment.findMany({
    where: {
      patientId: user.id,
      status: { in: ["CONFIRMED", "PENDING_APPROVAL"] },
      scheduledAt: { gte: new Date() },
    },
    include: { doctor: true },
    orderBy: { scheduledAt: "asc" },
    take: 5,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-950">{t("welcome", { name: user.name.split(" ")[0] })}</h1>
      <p className="mt-1 text-slate-500">{t("subtitle")}</p>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-brand-950">{t("upcomingTitle")}</h2>
        <Link href="/doctors">
          <Button size="sm" variant="outline">
            <Stethoscope className="h-4 w-4" />
            {t("findDoctorCta")}
          </Button>
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <Card className="mt-4">
          <CardContent className="py-10 text-center text-slate-500">{t("noUpcoming")}</CardContent>
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {upcoming.map((appt) => (
            <Link key={appt.id} href={`/patient/appointments/${appt.id}`}>
              <Card className="p-4 transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <CalendarDays className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-brand-950">
                        {tAppt("with")} Dr. {appt.doctor.name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {appt.scheduledAt.toLocaleString(locale, {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "America/Tegucigalpa",
                        })}
                      </p>
                    </div>
                  </div>
                  <AppointmentStatusBadge status={appt.status} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6">
        <Link href="/patient/appointments" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          {t("viewAllAppointments")} →
        </Link>
      </div>
    </div>
  );
}
