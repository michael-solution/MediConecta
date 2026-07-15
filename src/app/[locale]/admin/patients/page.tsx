"use client";

import { useTranslations, useLocale } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useAdminPatients, useTogglePatientActive } from "@/lib/queries/admin";
import { User } from "lucide-react";

interface AdminPatient {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  _count: { patientAppointments: number };
}

export default function AdminPatientsPage() {
  const t = useTranslations("admin.patients");
  const locale = useLocale();
  const { data: patients, isLoading } = useAdminPatients();
  const toggleActive = useTogglePatientActive();

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>

      <div className="mt-6">
        {isLoading ? (
          <FullPageSpinner />
        ) : !patients || patients.length === 0 ? (
          <p className="py-10 text-center text-white/60">{t("empty")}</p>
        ) : (
          <div className="space-y-3">
            {(patients as AdminPatient[]).map((p) => (
              <Card key={p.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{p.name}</p>
                    <p className="text-xs text-white/60">{p.email}</p>
                    <p className="text-xs text-white/60">
                      {t("appointments")}: {p._count.patientAppointments} · {new Date(p.createdAt).toLocaleDateString(locale)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={p.isActive ? "success" : "danger"}>{p.isActive ? t("active") : t("inactive")}</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    isLoading={toggleActive.isPending}
                    onClick={() => toggleActive.mutate({ patientId: p.id, isActive: !p.isActive })}
                  >
                    {p.isActive ? t("deactivate") : t("activate")}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
