import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOCTOR") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const appointments = await prisma.appointment.findMany({
    where: { doctorId: user.id, status: { in: ["CONFIRMED", "PENDING_PAYMENT", "COMPLETED"] } },
    include: { patient: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } } },
    orderBy: { scheduledAt: "desc" },
  });

  const patientsMap = new Map<string, { patient: (typeof appointments)[number]["patient"]; appointmentCount: number; lastVisit: Date }>();

  for (const appt of appointments) {
    const existing = patientsMap.get(appt.patient.id);
    if (existing) {
      existing.appointmentCount++;
    } else {
      patientsMap.set(appt.patient.id, {
        patient: appt.patient,
        appointmentCount: 1,
        lastVisit: appt.scheduledAt,
      });
    }
  }

  return NextResponse.json({ patients: Array.from(patientsMap.values()) });
}
