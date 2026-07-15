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

export default function PatientAppointmentsPage() {
  const t = useTranslations("patientPortal.appointments");
  const tStatus = useTranslations("appointmentStatus");
  const locale = useLocale();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");

  const { data: appointments, isLoading } = useAppointments(filter === "ALL" ? undefined : filter);

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-950">{t("title")}</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              filter === f ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 text-slate-600 hover:border-brand-300"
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
          <p className="py-10 text-center text-slate-500">{t("empty")}</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <Link key={appt.id} href={`/patient/appointments/${appt.id}`}>
                <Card className="p-4 transition-shadow hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                        <CalendarDays className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-brand-950">
                          {t("with")} Dr. {appt.doctor.name}
                        </p>
                        <p className="text-sm text-slate-500">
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
