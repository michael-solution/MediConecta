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
      <h1 className="text-2xl font-bold text-brand-950">{t("title")}</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">{t("total")}</p>
              <p className="text-xl font-bold text-brand-950">{formatCurrency(data.totalEarnings)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">{t("thisMonth")}</p>
              <p className="text-xl font-bold text-brand-950">{formatCurrency(data.monthEarnings)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">{t("consultations")}</p>
              <p className="text-xl font-bold text-brand-950">{data.consultationCount}</p>
            </div>
          </div>
        </Card>
      </div>

      <h2 className="mt-8 text-lg font-semibold text-brand-950">{t("historyTitle")}</h2>
      {data.payments.length === 0 ? (
        <p className="mt-4 text-center text-slate-500">{t("empty")}</p>
      ) : (
        <div className="mt-4 space-y-2">
          {data.payments.map((p) => (
            <Card key={p.id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-brand-950">{p.appointment.patient.name}</p>
                <p className="text-xs text-slate-500">
                  {new Date(p.appointment.scheduledAt).toLocaleDateString(locale)}
                </p>
              </div>
              <p className="font-semibold text-emerald-600">{formatCurrency(p.doctorEarning, p.currency)}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
