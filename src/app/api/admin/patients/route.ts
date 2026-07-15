import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const patients = await prisma.user.findMany({
    where: { role: "PATIENT" },
    include: { _count: { select: { patientAppointments: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ patients });
}
