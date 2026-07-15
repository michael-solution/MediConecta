import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notify } from "@/lib/notifications";
import { createRoomForAppointment } from "@/lib/daily";
import { appointmentActionSchema } from "@/lib/validations/appointment";

async function loadOwnedAppointment(id: string, userId: string) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { patient: true, doctor: true, payment: true, documents: true },
  });
  if (!appointment) return null;
  if (appointment.patientId !== userId && appointment.doctorId !== userId) return null;
  return appointment;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await params;
  const appointment =
    user.role === "ADMIN"
      ? await prisma.appointment.findUnique({
          where: { id },
          include: { patient: true, doctor: true, payment: true, documents: true },
        })
      : await loadOwnedAppointment(id, user.id);

  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });

  return NextResponse.json({ appointment });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await params;
  const appointment = await loadOwnedAppointment(id, user.id);
  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const json = await request.json();
  const parsed = appointmentActionSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.action === "approve") {
    if (user.id !== appointment.doctorId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    if (appointment.status !== "PENDING_APPROVAL") {
      return NextResponse.json({ error: "not_modifiable" }, { status: 409 });
    }

    const room = await createRoomForAppointment(appointment.id, appointment.scheduledAt, appointment.durationMinutes);

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status: "CONFIRMED",
        ...(room ? { videoRoomName: room.name, videoRoomUrl: room.url } : {}),
      },
    });

    const dateFormatted = appointment.scheduledAt.toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Tegucigalpa",
    });

    await notify({
      userId: appointment.patientId,
      type: "APPOINTMENT_CONFIRMATION",
      appointmentId: id,
      locale: appointment.patient.locale as "es" | "en",
      data: { counterpartName: appointment.doctor.name, date: dateFormatted },
    });

    return NextResponse.json({ appointment: updated });
  }

  if (parsed.data.action === "decline") {
    if (user.id !== appointment.doctorId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    if (appointment.status !== "PENDING_APPROVAL") {
      return NextResponse.json({ error: "not_modifiable" }, { status: 409 });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: "CANCELLED", cancelReason: parsed.data.cancelReason, cancelledAt: new Date() },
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
      data: { counterpartName: appointment.doctor.name, date: dateFormatted, reason: parsed.data.cancelReason ?? "" },
    });

    return NextResponse.json({ appointment: updated });
  }

  if (parsed.data.action === "complete") {
    if (user.id !== appointment.doctorId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    if (appointment.status !== "CONFIRMED") {
      return NextResponse.json({ error: "not_modifiable" }, { status: 409 });
    }

    // Consultation is done — the appointment now moves to awaiting payment rather than a
    // terminal COMPLETED state, since payment is only requested after the call in this flow.
    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: "PENDING_PAYMENT" },
    });

    await notify({
      userId: appointment.patientId,
      type: "CONSULTATION_COMPLETED",
      appointmentId: id,
      locale: appointment.patient.locale as "es" | "en",
      data: { counterpartName: appointment.doctor.name },
    });

    return NextResponse.json({ appointment: updated });
  }

  if (!["PENDING_APPROVAL", "CONFIRMED"].includes(appointment.status)) {
    return NextResponse.json({ error: "not_modifiable" }, { status: 409 });
  }

  const counterpartId = user.id === appointment.patientId ? appointment.doctorId : appointment.patientId;
  const counterpart = user.id === appointment.patientId ? appointment.doctor : appointment.patient;
  const selfName = user.id === appointment.patientId ? appointment.patient.name : appointment.doctor.name;

  if (parsed.data.action === "cancel") {
    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: "CANCELLED", cancelReason: parsed.data.cancelReason, cancelledAt: new Date() },
    });

    const dateFormatted = appointment.scheduledAt.toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Tegucigalpa",
    });

    await notify({
      userId: counterpartId,
      type: "APPOINTMENT_CANCELLATION",
      appointmentId: id,
      locale: counterpart.locale as "es" | "en",
      data: { counterpartName: selfName, date: dateFormatted, reason: parsed.data.cancelReason ?? "" },
    });

    return NextResponse.json({ appointment: updated });
  }

  // reschedule
  const newDate = new Date(parsed.data.scheduledAt);
  if (newDate.getTime() < Date.now()) {
    return NextResponse.json({ error: "slot_in_past" }, { status: 400 });
  }

  const slotEnd = new Date(newDate.getTime() + appointment.durationMinutes * 60 * 1000);
  const conflict = await prisma.appointment.findFirst({
    where: {
      id: { not: id },
      doctorId: appointment.doctorId,
      status: { in: ["CONFIRMED", "PENDING_APPROVAL"] },
      scheduledAt: { lt: slotEnd },
    },
  });
  if (conflict) {
    const conflictEnd = new Date(conflict.scheduledAt.getTime() + conflict.durationMinutes * 60 * 1000);
    if (conflictEnd > newDate) {
      return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });
    }
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { scheduledAt: newDate },
  });

  const dateFormatted = newDate.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Tegucigalpa",
  });

  await notify({
    userId: counterpartId,
    type: "APPOINTMENT_RESCHEDULED",
    appointmentId: id,
    locale: counterpart.locale as "es" | "en",
    data: { counterpartName: selfName, date: dateFormatted },
  });

  return NextResponse.json({ appointment: updated });
}
