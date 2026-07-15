import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { Users, Stethoscope, Clock, CalendarDays, CalendarCheck, DollarSign } from "lucide-react";

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireUser(locale, ["ADMIN"]);
  const t = await getTranslations({ locale, namespace: "admin.dashboard" });

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [
    totalPatients,
    totalDoctors,
    pendingDoctors,
    totalAppointments,
    appointmentsThisMonth,
    monthPayments,
    allTimePayments,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "PATIENT" } }),
    prisma.doctorProfile.count({ where: { status: "APPROVED" } }),
    prisma.doctorProfile.count({ where: { status: "PENDING" } }),
    prisma.appointment.count(),
    prisma.appointment.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.payment.findMany({ where: { status: "PAID", paidAt: { gte: startOfMonth } } }),
    prisma.payment.findMany({ where: { status: "PAID" } }),
  ]);

  const monthRevenue = monthPayments.reduce((sum, p) => sum + Number(p.commissionAmount), 0);
  const totalRevenue = allTimePayments.reduce((sum, p) => sum + Number(p.commissionAmount), 0);

  const stats = [
    { label: t("totalPatients"), value: totalPatients, Icon: Users, color: "brand" },
    { label: t("totalDoctors"), value: totalDoctors, Icon: Stethoscope, color: "red" },
    { label: t("pendingDoctors"), value: pendingDoctors, Icon: Clock, color: "amber" },
    { label: t("totalAppointments"), value: totalAppointments, Icon: CalendarDays, color: "brand" },
    { label: t("appointmentsThisMonth"), value: appointmentsThisMonth, Icon: CalendarCheck, color: "red" },
    { label: t("monthRevenue"), value: formatCurrency(monthRevenue), Icon: DollarSign, color: "amber" },
    { label: t("totalRevenue"), value: formatCurrency(totalRevenue), Icon: DollarSign, color: "amber" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
      <p className="mt-1 text-white/60">{t("subtitle")}</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, Icon, color }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br text-white ${
                  color === "amber"
                    ? "from-amber-400 to-amber-500"
                    : color === "red"
                      ? "from-red-400 to-red-500"
                      : "from-brand-400 to-brand-600"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-white/40">{label}</p>
                <p className="text-xl font-bold text-white">{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
