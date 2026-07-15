"use client";

import { useTranslations, useLocale } from "next-intl";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useMyPatients } from "@/lib/queries/doctor-portal";

export default function DoctorPatientsPage() {
  const t = useTranslations("doctor.patients");
  const locale = useLocale();
  const { data: patients, isLoading } = useMyPatients();

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>

      <div className="mt-6">
        {isLoading ? (
          <FullPageSpinner />
        ) : !patients || patients.length === 0 ? (
          <p className="py-10 text-center text-white/60">{t("empty")}</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {patients.map(({ patient, appointmentCount, lastVisit }) => (
              <Card key={patient.id} className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar src={patient.avatarUrl} name={patient.name} size="md" />
                  <div>
                    <p className="font-medium text-white">{patient.name}</p>
                    <p className="text-xs text-white/60">{patient.email}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm text-white/60">
                  <span>{t("appointmentsCount", { count: appointmentCount })}</span>
                  <span>
                    {t("lastVisit")}: {new Date(lastVisit).toLocaleDateString(locale)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
