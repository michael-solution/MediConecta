import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notify } from "@/lib/notifications";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { cancelReason } = await request.json();

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { patient: true, doctor: true },
  });
  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!["PENDING_APPROVAL", "CONFIRMED"].includes(appointment.status)) {
    return NextResponse.json({ error: "not_modifiable" }, { status: 409 });
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status: "CANCELLED", cancelReason, cancelledAt: new Date() },
  });

  const dateFormatted = appointment.scheduledAt.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Tegucigalpa",
  });

  await notify({
    userId: appointment.patientId,
    type: "APPOINTMENT_CANCELLATION",
    appointmentId: id,
    locale: appointment.patient.locale as "es" | "en",
    data: { counterpartName: appointment.doctor.name, date: dateFormatted, reason: cancelReason ?? "" },
  });
  await notify({
    userId: appointment.doctorId,
    type: "APPOINTMENT_CANCELLATION",
    appointmentId: id,
    locale: appointment.doctor.locale as "es" | "en",
    data: { counterpartName: appointment.patient.name, date: dateFormatted, reason: cancelReason ?? "" },
  });

  return NextResponse.json({ appointment: updated });
}
