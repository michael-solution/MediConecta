import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const doctor = await prisma.doctorProfile.findUnique({
    where: { userId: id, status: "APPROVED" },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
      specialties: { include: { specialty: true } },
      availability: true,
    },
  });

  if (!doctor) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({ doctor });
}
