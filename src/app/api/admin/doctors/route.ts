import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const doctors = await prisma.doctorProfile.findMany({
    where: status ? { status: status as never } : {},
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, createdAt: true } },
      specialties: { include: { specialty: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ doctors });
}
