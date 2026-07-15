import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { formatCurrency } from "@/lib/utils";
import { CalendarDays, Stethoscope, Clock, CheckCircle2, XCircle, Wallet } from "lucide-react";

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

  const [totalCount, upcoming, completedCount, cancelledCount, doctorsSeen, paidPayments] = await Promise.all([
    prisma.appointment.count({ where: { patientId: user.id } }),
    prisma.appointment.findMany({
      where: {
        patientId: user.id,
        status: { in: ["CONFIRMED", "PENDING_APPROVAL"] },
        scheduledAt: { gte: new Date() },
      },
      include: { doctor: true },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
    prisma.appointment.count({ where: { patientId: user.id, status: "COMPLETED" } }),
    prisma.appointment.count({ where: { patientId: user.id, status: "CANCELLED" } }),
    prisma.appointment.findMany({
      where: { patientId: user.id },
      distinct: ["doctorId"],
      select: { doctorId: true },
    }),
    prisma.payment.findMany({
      where: { appointment: { patientId: user.id }, status: "PAID" },
      select: { amount: true },
    }),
  ]);

  const totalSpent = paidPayments.reduce((sum, p) => sum + Number(p.amount), 0);

  const stats = [
    { label: t("totalAppointments"), value: totalCount, Icon: CalendarDays, from: "from-brand-400", to: "to-brand-600" },
    { label: t("upcomingCount"), value: upcoming.length, Icon: Clock, from: "from-amber-400", to: "to-amber-500" },
    { label: t("completedCount"), value: completedCount, Icon: CheckCircle2, from: "from-emerald-400", to: "to-emerald-500" },
    { label: t("cancelledCount"), value: cancelledCount, Icon: XCircle, from: "from-red-400", to: "to-red-500" },
    { label: t("doctorsSeen"), value: doctorsSeen.length, Icon: Stethoscope, from: "from-brand-400", to: "to-brand-600" },
    { label: t("totalSpent"), value: formatCurrency(totalSpent), Icon: Wallet, from: "from-amber-400", to: "to-amber-500" },
  ] as const;

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("welcome", { name: user.name.split(" ")[0] })}</h1>
      <p className="mt-1 text-white/60">{t("subtitle")}</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map(({ label, value, Icon, from, to }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${from} ${to} text-white`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs text-white/40">{label}</p>
                <p className="text-xl font-bold text-white">{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">{t("upcomingTitle")}</h2>
        <Link href="/patient/doctors">
          <Button size="sm" variant="outline">
            <Stethoscope className="h-4 w-4" />
            {t("findDoctorCta")}
          </Button>
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <Card className="mt-4">
          <CardContent className="py-10 text-center text-white/60">{t("noUpcoming")}</CardContent>
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {upcoming.map((appt) => (
            <Link key={appt.id} href={`/patient/appointments/${appt.id}`}>
              <Card className="p-4 transition-transform hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar src={appt.doctor.avatarUrl} name={appt.doctor.name} size="sm" />
                    <div>
                      <p className="font-medium text-white">
                        {tAppt("with")} Dr. {appt.doctor.name}
                      </p>
                      <p className="text-sm text-white/60">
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
        <Link href="/patient/appointments" className="text-sm font-medium text-amber-300 hover:text-amber-200">
          {t("viewAllAppointments")} →
        </Link>
      </div>
    </div>
  );
}
