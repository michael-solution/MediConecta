"use client";

import { useTranslations, useLocale } from "next-intl";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useAdminPayments } from "@/lib/queries/admin";
import { formatCurrency } from "@/lib/utils";

interface AdminPayment {
  id: string;
  amount: string;
  commissionAmount: string;
  currency: string;
  status: string;
  createdAt: string;
  appointment: { patient: { name: string }; doctor: { name: string }; scheduledAt: string };
}

export default function AdminPaymentsPage() {
  const t = useTranslations("admin.payments");
  const tPaymentStatus = useTranslations("paymentStatus");
  const locale = useLocale();
  const { data, isLoading } = useAdminPayments();

  if (isLoading || !data) return <FullPageSpinner />;

  const payments = data.payments as AdminPayment[];

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-950">{t("title")}</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <p className="text-xs text-slate-400">{t("grossTotal")}</p>
          <p className="text-2xl font-bold text-brand-950">{formatCurrency(data.totals.gross)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-slate-400">{t("commissionTotal")}</p>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(data.totals.commission)}</p>
        </Card>
      </div>

      <div className="mt-6">
        {payments.length === 0 ? (
          <p className="py-10 text-center text-slate-500">{t("empty")}</p>
        ) : (
          <div className="space-y-2">
            {payments.map((p) => (
              <Card key={p.id} className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-medium text-brand-950">
                    {p.appointment.patient.name} · Dr. {p.appointment.doctor.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(p.appointment.scheduledAt).toLocaleDateString(locale)}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-brand-950">
                    {t("amount")}: {formatCurrency(p.amount, p.currency)}
                  </span>
                  <span className="text-emerald-600">
                    {t("commission")}: {formatCurrency(p.commissionAmount, p.currency)}
                  </span>
                  <Badge variant={p.status === "PAID" ? "success" : "neutral"}>
                    {tPaymentStatus(p.status as never)}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
