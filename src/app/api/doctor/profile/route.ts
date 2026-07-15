import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOCTOR") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const profile = await prisma.doctorProfile.findUnique({
    where: { userId: user.id },
    include: { specialties: { include: { specialty: true } } },
  });

  return NextResponse.json({ user, profile });
}
