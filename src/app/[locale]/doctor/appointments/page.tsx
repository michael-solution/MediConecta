"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card } from "@/components/ui/card";
import { FullPageSpinner } from "@/components/ui/spinner";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { useAppointments } from "@/lib/queries/appointments";
import { cn } from "@/lib/utils";
import { CalendarDays } from "lucide-react";

const FILTERS = ["ALL", "PENDING_APPROVAL", "PENDING_PAYMENT", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

export default function DoctorAppointmentsPage() {
  const t = useTranslations("patientPortal.appointments");
  const tStatus = useTranslations("appointmentStatus");
  const locale = useLocale();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");

  const { data: appointments, isLoading } = useAppointments(filter === "ALL" ? undefined : filter);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              filter === f
                ? "border-amber-400 bg-amber-400 text-brand-950"
                : "border-white/15 bg-white/5 text-white/70 hover:border-white/30"
            )}
          >
            {f === "ALL" ? t("filterAll") : tStatus(f)}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {isLoading ? (
          <FullPageSpinner />
        ) : !appointments || appointments.length === 0 ? (
          <p className="py-10 text-center text-white/60">{t("empty")}</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <Link key={appt.id} href={`/doctor/appointments/${appt.id}`}>
                <Card className="p-4 transition-transform hover:-translate-y-0.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white">
                        <CalendarDays className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          {t("with")} {appt.patient.name}
                        </p>
                        <p className="text-sm text-white/60">
                          {new Date(appt.scheduledAt).toLocaleString(locale, {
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
      </div>
    </div>
  );
}
