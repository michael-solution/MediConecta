"use client";

import { useMemo, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { FullPageSpinner } from "@/components/ui/spinner";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { useAppointments, type AppointmentListItem } from "@/lib/queries/appointments";
import { formatCurrency, cn } from "@/lib/utils";
import { CalendarDays, CheckCircle2, XCircle, Clock, ChevronRight } from "lucide-react";

const FILTERS = ["ALL", "PENDING_APPROVAL", "PENDING_PAYMENT", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

export default function PatientAppointmentsPage() {
  const t = useTranslations("patientPortal.appointments");
  const tDash = useTranslations("patientPortal.dashboard");
  const tStatus = useTranslations("appointmentStatus");
  const tPaymentStatus = useTranslations("paymentStatus");
  const locale = useLocale();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");

  const { data: appointments, isLoading } = useAppointments();

  const stats = useMemo(() => {
    const list = appointments ?? [];
    const now = new Date();
    const upcomingList = list.filter(
      (a) => ["CONFIRMED", "PENDING_APPROVAL"].includes(a.status) && new Date(a.scheduledAt) >= now
    );
    return {
      total: list.length,
      upcoming: upcomingList.length,
      completed: list.filter((a) => a.status === "COMPLETED").length,
      cancelled: list.filter((a) => a.status === "CANCELLED").length,
      next: [...upcomingList].sort(
        (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
      )[0] as AppointmentListItem | undefined,
    };
  }, [appointments]);

  const filtered = useMemo(() => {
    if (!appointments) return [];
    if (filter === "ALL") return appointments;
    return appointments.filter((a) => a.status === filter);
  }, [appointments, filter]);

  const statCards = [
    { label: tDash("totalAppointments"), value: stats.total, Icon: CalendarDays, from: "from-brand-400", to: "to-brand-600" },
    { label: tDash("upcomingCount"), value: stats.upcoming, Icon: Clock, from: "from-amber-400", to: "to-amber-500" },
    { label: tDash("completedCount"), value: stats.completed, Icon: CheckCircle2, from: "from-emerald-400", to: "to-emerald-500" },
    { label: tDash("cancelledCount"), value: stats.cancelled, Icon: XCircle, from: "from-red-400", to: "to-red-500" },
  ] as const;

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>

      {isLoading ? (
        <FullPageSpinner />
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map(({ label, value, Icon, from, to }) => (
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

          {stats.next && (
            <Link href={`/patient/appointments/${stats.next.id}`}>
              <Card className="mt-4 flex items-center justify-between gap-3 p-4 transition-transform hover:-translate-y-0.5">
                <div className="flex items-center gap-3">
                  <Avatar src={stats.next.doctor.avatarUrl} name={stats.next.doctor.name} size="sm" />
                  <div>
                    <p className="text-xs text-white/40">{tDash("upcomingCount")}</p>
                    <p className="font-medium text-white">
                      {t("with")} Dr. {stats.next.doctor.name} ·{" "}
                      {new Date(stats.next.scheduledAt).toLocaleString(locale, {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "America/Tegucigalpa",
                      })}
                    </p>
                  </div>
                </div>
                <AppointmentStatusBadge status={stats.next.status} />
              </Card>
            </Link>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === f ? "border-amber-400 bg-amber-400 text-brand-950" : "border-white/15 bg-white/5 text-white/70 hover:border-white/30"
                )}
              >
                {f === "ALL" ? t("filterAll") : tStatus(f)}
              </button>
            ))}
          </div>

          <Card className="mt-4 overflow-hidden">
            {filtered.length === 0 ? (
              <p className="py-10 text-center text-white/60">{t("empty")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-white/40">
                      <th className="px-4 py-3 font-medium">{t("columnDoctor")}</th>
                      <th className="px-4 py-3 font-medium">{t("columnDateTime")}</th>
                      <th className="px-4 py-3 font-medium">{t("columnReason")}</th>
                      <th className="px-4 py-3 font-medium">{t("columnStatus")}</th>
                      <th className="px-4 py-3 font-medium">{t("columnPayment")}</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filtered.map((appt) => (
                      <tr key={appt.id} className="transition-colors hover:bg-white/5">
                        <td className="px-4 py-3">
                          <Link href={`/patient/appointments/${appt.id}`} className="flex items-center gap-3">
                            <Avatar src={appt.doctor.avatarUrl} name={appt.doctor.name} size="sm" />
                            <span className="font-medium text-white">Dr. {appt.doctor.name}</span>
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-white/80">
                          {new Date(appt.scheduledAt).toLocaleString(locale, {
                            dateStyle: "medium",
                            timeStyle: "short",
                            timeZone: "America/Tegucigalpa",
                          })}
                        </td>
                        <td className="max-w-[220px] truncate px-4 py-3 text-white/60">
                          {appt.reasonForVisit || t("notSpecified")}
                        </td>
                        <td className="px-4 py-3">
                          <AppointmentStatusBadge status={appt.status} />
                        </td>
                        <td className="px-4 py-3 text-white/80">
                          {appt.payment
                            ? `${formatCurrency(appt.payment.amount, appt.payment.currency)} · ${tPaymentStatus(appt.payment.status as never)}`
                            : t("noPayment")}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/patient/appointments/${appt.id}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 hover:text-amber-200"
                          >
                            {t("view")}
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
