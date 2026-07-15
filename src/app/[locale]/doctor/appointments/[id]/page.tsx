"use client";

import { use } from "react";
import { AppointmentDetail } from "@/components/appointments/appointment-detail";

export default function DoctorAppointmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <AppointmentDetail appointmentId={id} viewerRole="DOCTOR" />;
}
