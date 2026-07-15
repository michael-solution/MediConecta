"use client";

import { use } from "react";
import { VideoCall } from "@/components/appointments/video-call";

export default function DoctorCallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <VideoCall appointmentId={id} viewerRole="DOCTOR" />;
}
