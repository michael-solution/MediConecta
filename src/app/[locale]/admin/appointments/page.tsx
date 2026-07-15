"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { FullPageSpinner } from "@/components/ui/spinner";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import { useAdminAppointments, useAdminCancelAppointment } from "@/lib/queries/admin";
import { cn } from "@/lib/utils";

const FILTERS = ["ALL", "PENDING_APPROVAL", "PENDING_PAYMENT", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

interface AdminAppointment {
  id: string;
  scheduledAt: string;
  status: string;
  patient: { name: string; email: string };
  doctor: { name: string; email: string };
}

export default function AdminAppointmentsPage() {
  const t = useTranslations("admin.appointments");
  const tStatus = useTranslations("appointmentStatus");
  const tPatientAppt = useTranslations("patientPortal.appointments");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const { data: appointments, isLoading } = useAdminAppointments(filter === "ALL" ? undefined : filter);
  const cancelMutation = useAdminCancelAppointment();

  const [cancelTarget, setCancelTarget] = useState<AdminAppointment | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  async function handleCancel() {
    if (!cancelTarget) return;
    await cancelMutation.mutateAsync({ id: cancelTarget.id, cancelReason });
    setCancelTarget(null);
    setCancelReason("");
  }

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
            {f === "ALL" ? tPatientAppt("filterAll") : tStatus(f)}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {isLoading ? (
          <FullPageSpinner />
        ) : !appointments || appointments.length === 0 ? (
          <p className="py-10 text-center text-white/60">{tPatientAppt("empty")}</p>
        ) : (
          <div className="space-y-3">
            {(appointments as AdminAppointment[]).map((appt) => (
              <Card key={appt.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-medium text-white">
                    {appt.patient.name} · Dr. {appt.doctor.name}
                  </p>
                  <p className="text-sm text-white/60">
                    {new Date(appt.scheduledAt).toLocaleString(locale, {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "America/Tegucigalpa",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <AppointmentStatusBadge status={appt.status} />
                  {["PENDING_APPROVAL", "CONFIRMED"].includes(appt.status) && (
                    <Button size="sm" variant="danger" onClick={() => setCancelTarget(appt)}>
                      {t("cancel")}
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={!!cancelTarget} onClose={() => setCancelTarget(null)} title={t("cancel")}>
        <Input
          placeholder={t("cancelReasonLabel")}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setCancelTarget(null)}>
            {tCommon("cancel")}
          </Button>
          <Button variant="danger" onClick={handleCancel} isLoading={cancelMutation.isPending}>
            {t("cancel")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
