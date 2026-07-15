import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notifications";
import type { NotificationType } from "@prisma/client";

const WINDOW_MINUTES = 15;

async function sendRemindersFor(hoursOut: number, type: NotificationType) {
  const windowStart = new Date(Date.now() + hoursOut * 60 * 60 * 1000);
  const windowEnd = new Date(windowStart.getTime() + WINDOW_MINUTES * 60 * 1000);

  const appointments = await prisma.appointment.findMany({
    where: { status: "CONFIRMED", scheduledAt: { gte: windowStart, lte: windowEnd } },
    include: { patient: true, doctor: true },
  });

  let sent = 0;

  for (const appointment of appointments) {
    const alreadySent = await prisma.notificationLog.findFirst({
      where: { appointmentId: appointment.id, type },
    });
    if (alreadySent) continue;

    const dateFormatted = appointment.scheduledAt.toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Tegucigalpa",
    });

    await notify({
      userId: appointment.patientId,
      type,
      appointmentId: appointment.id,
      locale: appointment.patient.locale as "es" | "en",
      data: { counterpartName: appointment.doctor.name, date: dateFormatted },
    });
    await notify({
      userId: appointment.doctorId,
      type,
      appointmentId: appointment.id,
      locale: appointment.doctor.locale as "es" | "en",
      data: { counterpartName: appointment.patient.name, date: dateFormatted },
    });
    sent++;
  }

  return sent;
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const provided = request.headers.get("authorization")?.replace("Bearer ", "");
    if (provided !== cronSecret) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const sent24h = await sendRemindersFor(24, "APPOINTMENT_REMINDER_24H");
  const sent1h = await sendRemindersFor(1, "APPOINTMENT_REMINDER_1H");

  return NextResponse.json({ sent24h, sent1h });
}
