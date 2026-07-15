"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

const variantByStatus = {
  PENDING_APPROVAL: "warning",
  PENDING_PAYMENT: "warning",
  CONFIRMED: "success",
  CANCELLED: "danger",
  COMPLETED: "brand",
  RESCHEDULED: "warning",
  NO_SHOW: "neutral",
} as const;

export function AppointmentStatusBadge({ status }: { status: string }) {
  const t = useTranslations("appointmentStatus");
  const variant = variantByStatus[status as keyof typeof variantByStatus] ?? "neutral";
  return <Badge variant={variant}>{t(status as never)}</Badge>;
}
