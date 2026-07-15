import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notify } from "@/lib/notifications";
import { createAppointmentSchema } from "@/lib/validations/appointment";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const where =
    user.role === "DOCTOR"
      ? { doctorId: user.id, ...(status ? { status: status as never } : {}) }
      : user.role === "PATIENT"
        ? { patientId: user.id, ...(status ? { status: status as never } : {}) }
        : { ...(status ? { status: status as never } : {}) };

  const appointments = await prisma.appointment.findMany({
    where,
    include: {
      patient: { select: { id: true, name: true, avatarUrl: true } },
      doctor: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          doctorProfile: { include: { specialties: { include: { specialty: true } } } },
        },
      },
      payment: true,
    },
    orderBy: { scheduledAt: "desc" },
  });

  return NextResponse.json({ appointments });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "PATIENT") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = createAppointmentSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { doctorId, scheduledAt, reasonForVisit } = parsed.data;

  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: doctorId, status: "APPROVED" },
    include: { user: true },
  });
  if (!doctorProfile) {
    return NextResponse.json({ error: "doctor_not_found" }, { status: 404 });
  }

  const scheduledDate = new Date(scheduledAt);
  if (scheduledDate.getTime() < Date.now()) {
    return NextResponse.json({ error: "slot_in_past" }, { status: 400 });
  }

  const durationMinutes = doctorProfile.durationMinutes;
  const slotEnd = new Date(scheduledDate.getTime() + durationMinutes * 60 * 1000);

  // PENDING_APPROVAL holds the slot while awaiting the doctor's decision; PENDING_PAYMENT is now
  // a post-consultation state (the appointment's original time has already passed) and no longer
  // competes for the slot.
  const conflict = await prisma.appointment.findFirst({
    where: {
      doctorId,
      status: { in: ["CONFIRMED", "PENDING_APPROVAL"] },
      scheduledAt: { lt: slotEnd },
    },
  });
  if (conflict) {
    const conflictEnd = new Date(conflict.scheduledAt.getTime() + conflict.durationMinutes * 60 * 1000);
    if (conflictEnd > scheduledDate) {
      return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });
    }
  }

  const appointment = await prisma.appointment.create({
    data: {
      patientId: user.id,
      doctorId,
      scheduledAt: scheduledDate,
      durationMinutes,
      reasonForVisit,
      status: "PENDING_APPROVAL",
    },
  });

  const dateFormatted = scheduledDate.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Tegucigalpa",
  });

  await notify({
    userId: doctorId,
    type: "NEW_BOOKING_NOTIFICATION",
    appointmentId: appointment.id,
    locale: doctorProfile.user.locale as "es" | "en",
    data: { counterpartName: user.name, date: dateFormatted },
  });

  return NextResponse.json({ appointment }, { status: 201 });
}
