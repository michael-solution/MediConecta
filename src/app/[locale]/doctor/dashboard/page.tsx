import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { formatCurrency } from "@/lib/utils";
import { CalendarDays, Wallet, Users } from "lucide-react";

export default async function DoctorDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser(locale, ["DOCTOR"]);
  const t = await getTranslations({ locale, namespace: "doctor.dashboard" });
  const tAppt = await getTranslations({ locale, namespace: "patientPortal.appointments" });

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [todayAppointments, upcoming, monthPayments, distinctPatients] = await Promise.all([
    prisma.appointment.findMany({
      where: { doctorId: user.id, status: "CONFIRMED", scheduledAt: { gte: startOfDay, lte: endOfDay } },
      include: { patient: true },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.appointment.findMany({
      where: {
        doctorId: user.id,
        status: { in: ["CONFIRMED", "PENDING_APPROVAL"] },
        scheduledAt: { gt: endOfDay },
      },
      include: { patient: true },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
    prisma.payment.findMany({
      where: { appointment: { doctorId: user.id }, status: "PAID", paidAt: { gte: startOfMonth } },
    }),
    prisma.appointment.findMany({
      where: { doctorId: user.id, status: { in: ["CONFIRMED", "COMPLETED"] } },
      distinct: ["patientId"],
      select: { patientId: true },
    }),
  ]);

  const monthEarnings = monthPayments.reduce((sum, p) => sum + Number(p.doctorEarning), 0);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("welcome", { name: user.name.split(" ")[0] })}</h1>
      <p className="mt-1 text-white/60">{t("subtitle")}</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-white/40">{t("todayTitle")}</p>
              <p className="text-xl font-bold text-white">{todayAppointments.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-500 text-brand-950">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-white/40">{t("monthEarnings")}</p>
              <p className="text-xl font-bold text-white">{formatCurrency(monthEarnings)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-red-400 to-red-500 text-white">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-white/40">{t("totalPatients")}</p>
              <p className="text-xl font-bold text-white">{distinctPatients.length}</p>
            </div>
          </div>
        </Card>
      </div>

      <h2 className="mt-8 text-lg font-semibold text-white">{t("todayTitle")}</h2>
      {todayAppointments.length === 0 ? (
        <Card className="mt-4">
          <CardContent className="py-8 text-center text-white/60">{t("noToday")}</CardContent>
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {todayAppointments.map((appt) => (
            <Link key={appt.id} href={`/doctor/appointments/${appt.id}`}>
              <Card className="p-4 transition-transform hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">
                      {tAppt("with")} {appt.patient.name}
                    </p>
                    <p className="text-sm text-white/60">
                      {appt.scheduledAt.toLocaleString(locale, { timeStyle: "short", timeZone: "America/Tegucigalpa" })}
                    </p>
                  </div>
                  <AppointmentStatusBadge status={appt.status} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <h2 className="mt-8 text-lg font-semibold text-white">{t("upcomingTitle")}</h2>
      {upcoming.length === 0 ? (
        <Card className="mt-4">
          <CardContent className="py-8 text-center text-white/60">{t("noUpcoming")}</CardContent>
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {upcoming.map((appt) => (
            <Link key={appt.id} href={`/doctor/appointments/${appt.id}`}>
              <Card className="p-4 transition-transform hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">
                      {tAppt("with")} {appt.patient.name}
                    </p>
                    <p className="text-sm text-white/60">
                      {appt.scheduledAt.toLocaleString(locale, {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "America/Tegucigalpa",
                      })}
                    </p>
                  </div>
                  <AppointmentStatusBadge status={appt.status} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
