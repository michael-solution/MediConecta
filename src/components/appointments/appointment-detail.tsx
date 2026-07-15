"use client";

import { useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Modal } from "@/components/ui/modal";
import { FullPageSpinner } from "@/components/ui/spinner";
import { AppointmentStatusBadge } from "@/components/appointment-status-badge";
import {
  useAppointment,
  useCancelAppointment,
  useRescheduleAppointment,
  useCompleteAppointment,
  useApproveAppointment,
  useDeclineAppointment,
  useCheckout,
} from "@/lib/queries/appointments";
import { useUploadDocument, downloadDocument } from "@/lib/queries/documents";
import { formatCurrency } from "@/lib/utils";
import {
  Video,
  FileText,
  Download,
  Upload,
  XCircle,
  CalendarClock,
  CreditCard,
  CheckCircle2,
  Check,
} from "lucide-react";

// MVP targets Honduras only, which uses a fixed UTC-6 offset year-round (no
// DST) — matches src/lib/scheduling.ts. The reschedule input is a native
// <input type="datetime-local"> ("YYYY-MM-DDTHH:mm", no offset), so it must be
// anchored to this fixed offset rather than `new Date(...)`'s implicit parse,
// which would instead use the browser/OS's own local timezone and can produce
// the wrong UTC instant (even one that looks like it's already in the past).
const HONDURAS_OFFSET = "-06:00";

export function AppointmentDetail({
  appointmentId,
  viewerRole,
}: {
  appointmentId: string;
  viewerRole: "PATIENT" | "DOCTOR";
}) {
  const t = useTranslations("patientPortal.appointmentDetail");
  const tCommon = useTranslations("common");
  const tPaymentStatus = useTranslations("paymentStatus");
  const locale = useLocale();
  const { data: appointment, isLoading } = useAppointment(appointmentId);

  const checkout = useCheckout();
  const cancelMutation = useCancelAppointment(appointmentId);
  const rescheduleMutation = useRescheduleAppointment(appointmentId);
  const completeMutation = useCompleteAppointment(appointmentId);
  const approveMutation = useApproveAppointment(appointmentId);
  const declineMutation = useDeclineAppointment(appointmentId);
  const uploadMutation = useUploadDocument(appointmentId);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [newDateTime, setNewDateTime] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (isLoading) return <FullPageSpinner />;
  if (!appointment) return <p className="py-20 text-center text-slate-500">{tCommon("notFound")}</p>;

  const counterpart = viewerRole === "PATIENT" ? appointment.doctor : appointment.patient;
  const counterpartLabel = viewerRole === "PATIENT" ? `Dr. ${counterpart.name}` : counterpart.name;
  const canModify = ["PENDING_APPROVAL", "CONFIRMED"].includes(appointment.status);
  const portalPrefix = viewerRole === "PATIENT" ? "/patient" : "/doctor";

  async function handlePay() {
    setActionError(null);
    try {
      const result = await checkout.mutateAsync(appointmentId);
      if (result.url) window.location.href = result.url;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "error");
    }
  }

  async function handleApprove() {
    setActionError(null);
    try {
      await approveMutation.mutateAsync();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "error");
    }
  }

  async function handleDecline() {
    setActionError(null);
    try {
      await declineMutation.mutateAsync(declineReason || undefined);
      setDeclineOpen(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "error");
    }
  }

  async function handleCancel() {
    setActionError(null);
    try {
      await cancelMutation.mutateAsync(cancelReason || undefined);
      setCancelOpen(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "error");
    }
  }

  async function handleReschedule() {
    if (!newDateTime) return;
    setActionError(null);
    try {
      await rescheduleMutation.mutateAsync(new Date(`${newDateTime}:00${HONDURAS_OFFSET}`).toISOString());
      setRescheduleOpen(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "error");
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError(null);
    try {
      await uploadMutation.mutateAsync(file);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "error");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-950">{t("title")}</h1>
        <AppointmentStatusBadge status={appointment.status} />
      </div>

      {actionError && (
        <Alert variant="error" className="mt-4">
          {actionError}
        </Alert>
      )}

      <Card className="mt-4">
        <CardContent className="space-y-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {viewerRole === "PATIENT" ? t("withDoctor") : t("withPatient")}
            </p>
            <p className="mt-1 font-medium text-brand-950">{counterpartLabel}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{t("dateTime")}</p>
            <p className="mt-1 text-brand-950">
              {new Date(appointment.scheduledAt).toLocaleString(locale, {
                dateStyle: "full",
                timeStyle: "short",
                timeZone: "America/Tegucigalpa",
              })}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{t("reason")}</p>
            <p className="mt-1 text-brand-950">{appointment.reasonForVisit || t("noReason")}</p>
          </div>
          {appointment.payment && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{t("payment")}</p>
              <p className="mt-1 text-brand-950">
                {formatCurrency(appointment.payment.amount, appointment.payment.currency)} ·{" "}
                {tPaymentStatus(appointment.payment.status as never)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {appointment.status === "PENDING_APPROVAL" && viewerRole === "PATIENT" && (
        <Alert variant="info" className="mt-4">
          {t("waitingForApproval")}
        </Alert>
      )}

      {appointment.status === "PENDING_PAYMENT" && viewerRole === "DOCTOR" && (
        <Alert variant="info" className="mt-4">
          {t("awaitingPatientPayment")}
        </Alert>
      )}

      {appointment.status === "CONFIRMED" && viewerRole === "PATIENT" && appointment.doctorJoinedAt && (
        <Alert variant="success" className="mt-4">
          {t("doctorInCall")}
        </Alert>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {appointment.status === "PENDING_APPROVAL" && viewerRole === "DOCTOR" && (
          <>
            <Button onClick={handleApprove} isLoading={approveMutation.isPending}>
              <Check className="h-4 w-4" />
              {t("approveRequest")}
            </Button>
            <Button variant="danger" onClick={() => setDeclineOpen(true)}>
              <XCircle className="h-4 w-4" />
              {t("declineRequest")}
            </Button>
          </>
        )}

        {viewerRole === "PATIENT" && appointment.status === "PENDING_PAYMENT" && (
          <Button onClick={handlePay} isLoading={checkout.isPending}>
            <CreditCard className="h-4 w-4" />
            {t("payNow")}
          </Button>
        )}

        {appointment.status === "CONFIRMED" && (
          <Link href={`${portalPrefix}/appointments/${appointmentId}/call`}>
            <Button variant={viewerRole === "PATIENT" && appointment.doctorJoinedAt ? "primary" : "secondary"}>
              <Video className="h-4 w-4" />
              {t("joinCall")}
            </Button>
          </Link>
        )}

        {viewerRole === "DOCTOR" && appointment.status === "CONFIRMED" && (
          <Button variant="outline" onClick={() => completeMutation.mutate()} isLoading={completeMutation.isPending}>
            <CheckCircle2 className="h-4 w-4" />
            {t("markCompleted")}
          </Button>
        )}

        {canModify && (
          <Button variant="outline" onClick={() => setRescheduleOpen(true)}>
            <CalendarClock className="h-4 w-4" />
            {t("rescheduleAppointment")}
          </Button>
        )}

        {canModify && (
          <Button variant="danger" onClick={() => setCancelOpen(true)}>
            <XCircle className="h-4 w-4" />
            {t("cancelAppointment")}
          </Button>
        )}
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-brand-950">{t("documentsTitle")}</h2>
          {viewerRole === "DOCTOR" && (
            <>
              <input ref={fileInputRef} type="file" className="hidden" onChange={handleUpload} />
              <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()} isLoading={uploadMutation.isPending}>
                <Upload className="h-4 w-4" />
                {t("uploadDocument")}
              </Button>
            </>
          )}
        </div>

        {appointment.documents.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">{t("noDocuments")}</p>
        ) : (
          <div className="mt-3 space-y-2">
            {appointment.documents.map((doc: { id: string; fileName: string }) => (
              <Card key={doc.id} className="flex items-center justify-between p-3">
                <div className="flex items-center gap-2 text-sm text-brand-950">
                  <FileText className="h-4 w-4 text-brand-500" />
                  {doc.fileName}
                </div>
                <button
                  onClick={() => downloadDocument(doc.id)}
                  className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title={t("cancelAppointment")}>
        <p className="text-sm text-slate-600">{t("confirmCancel")}</p>
        <div className="mt-4">
          <Label htmlFor="cancelReason">{t("cancelReasonLabel")}</Label>
          <Input id="cancelReason" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setCancelOpen(false)}>
            {tCommon("cancel")}
          </Button>
          <Button variant="danger" onClick={handleCancel} isLoading={cancelMutation.isPending}>
            {t("cancelAppointment")}
          </Button>
        </div>
      </Modal>

      <Modal open={rescheduleOpen} onClose={() => setRescheduleOpen(false)} title={t("rescheduleAppointment")}>
        <Label htmlFor="newDateTime">{t("dateTime")}</Label>
        <Input
          id="newDateTime"
          type="datetime-local"
          value={newDateTime}
          onChange={(e) => setNewDateTime(e.target.value)}
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setRescheduleOpen(false)}>
            {tCommon("cancel")}
          </Button>
          <Button onClick={handleReschedule} isLoading={rescheduleMutation.isPending} disabled={!newDateTime}>
            {t("rescheduleAppointment")}
          </Button>
        </div>
      </Modal>

      <Modal open={declineOpen} onClose={() => setDeclineOpen(false)} title={t("declineRequest")}>
        <p className="text-sm text-slate-600">{t("confirmDecline")}</p>
        <div className="mt-4">
          <Label htmlFor="declineReason">{t("cancelReasonLabel")}</Label>
          <Input id="declineReason" value={declineReason} onChange={(e) => setDeclineReason(e.target.value)} />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeclineOpen(false)}>
            {tCommon("cancel")}
          </Button>
          <Button variant="danger" onClick={handleDecline} isLoading={declineMutation.isPending}>
            {t("declineRequest")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
