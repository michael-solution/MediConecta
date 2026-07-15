"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useAdminDoctors, useDoctorApprovalAction } from "@/lib/queries/admin";
import { cn, formatCurrency } from "@/lib/utils";
import { Check, X, Stethoscope } from "lucide-react";

const FILTERS = ["PENDING", "APPROVED", "REJECTED", "ALL"] as const;

interface AdminDoctor {
  userId: string;
  licenseNumber: string;
  consultationFee: string;
  currency: string;
  status: string;
  user: { id: string; name: string; email: string; phone: string | null };
  specialties: { specialty: { id: string; nameEs: string; nameEn: string } }[];
}

export default function AdminDoctorsPage() {
  const t = useTranslations("admin.doctors");
  const tCommon = useTranslations("common");
  const tDoctorStatus = useTranslations("doctorStatus");
  const locale = useLocale() as "es" | "en";
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("PENDING");
  const { data: doctors, isLoading } = useAdminDoctors(filter === "ALL" ? undefined : filter);
  const approvalAction = useDoctorApprovalAction();

  const [rejectTarget, setRejectTarget] = useState<AdminDoctor | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  async function handleApprove(doctorId: string) {
    await approvalAction.mutateAsync({ doctorId, action: "approve" });
  }

  async function handleReject() {
    if (!rejectTarget) return;
    await approvalAction.mutateAsync({ doctorId: rejectTarget.userId, action: "reject", rejectionReason });
    setRejectTarget(null);
    setRejectionReason("");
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
            {t(`filter${f.charAt(0)}${f.slice(1).toLowerCase()}` as never)}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {isLoading ? (
          <FullPageSpinner />
        ) : !doctors || doctors.length === 0 ? (
          <p className="py-10 text-center text-white/60">{t("empty")}</p>
        ) : (
          <div className="space-y-3">
            {(doctors as AdminDoctor[]).map((doc) => (
              <Card key={doc.userId} className="p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white">
                      <Stethoscope className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-white">Dr. {doc.user.name}</p>
                      <p className="text-xs text-white/60">{doc.user.email}</p>
                      <p className="text-xs text-white/60">
                        {t("licenseNumber")}: {doc.licenseNumber} · {formatCurrency(doc.consultationFee, doc.currency)}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {doc.specialties.map(({ specialty: s }) => (
                          <Badge key={s.id} variant="brand">
                            {locale === "es" ? s.nameEs : s.nameEn}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {doc.status === "PENDING" && (
                      <>
                        <Button size="sm" onClick={() => handleApprove(doc.userId)} isLoading={approvalAction.isPending}>
                          <Check className="h-4 w-4" />
                          {t("approve")}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => setRejectTarget(doc)}>
                          <X className="h-4 w-4" />
                          {t("reject")}
                        </Button>
                      </>
                    )}
                    {doc.status !== "PENDING" && (
                      <Badge variant={doc.status === "APPROVED" ? "success" : "danger"}>
                        {tDoctorStatus(doc.status as never)}
                      </Badge>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={!!rejectTarget} onClose={() => setRejectTarget(null)} title={t("reject")}>
        <Input
          placeholder={t("rejectReasonPrompt")}
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setRejectTarget(null)}>
            {tCommon("cancel")}
          </Button>
          <Button variant="danger" onClick={handleReject} isLoading={approvalAction.isPending}>
            {t("reject")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
