"use client";

import { useTranslations, useLocale } from "next-intl";
import { Card } from "@/components/ui/card";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useMyEarnings } from "@/lib/queries/doctor-portal";
import { formatCurrency } from "@/lib/utils";
import { Wallet, TrendingUp, Stethoscope } from "lucide-react";

export default function DoctorEarningsPage() {
  const t = useTranslations("doctor.earnings");
  const locale = useLocale();
  const { data, isLoading } = useMyEarnings();

  if (isLoading || !data) return <FullPageSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-500 text-brand-950">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-white/40">{t("total")}</p>
              <p className="text-xl font-bold text-white">{formatCurrency(data.totalEarnings)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-white/40">{t("thisMonth")}</p>
              <p className="text-xl font-bold text-white">{formatCurrency(data.monthEarnings)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-red-400 to-red-500 text-white">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-white/40">{t("consultations")}</p>
              <p className="text-xl font-bold text-white">{data.consultationCount}</p>
            </div>
          </div>
        </Card>
      </div>

      <h2 className="mt-8 text-lg font-semibold text-white">{t("historyTitle")}</h2>
      {data.payments.length === 0 ? (
        <p className="mt-4 text-center text-white/60">{t("empty")}</p>
      ) : (
        <div className="mt-4 space-y-2">
          {data.payments.map((p) => (
            <Card key={p.id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-white">{p.appointment.patient.name}</p>
                <p className="text-xs text-white/60">
                  {new Date(p.appointment.scheduledAt).toLocaleDateString(locale)}
                </p>
              </div>
              <p className="font-semibold text-emerald-400">{formatCurrency(p.doctorEarning, p.currency)}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
