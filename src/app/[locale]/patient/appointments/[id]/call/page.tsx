"use client";

import { use } from "react";
import { VideoCall } from "@/components/appointments/video-call";

export default function PatientCallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <VideoCall appointmentId={id} viewerRole="PATIENT" />;
}
