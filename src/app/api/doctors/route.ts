import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const specialtySlug = searchParams.get("specialty");
  const q = searchParams.get("q");

  const doctors = await prisma.doctorProfile.findMany({
    where: {
      status: "APPROVED",
      user: {
        isActive: true,
        ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      },
      ...(specialtySlug
        ? { specialties: { some: { specialty: { slug: specialtySlug } } } }
        : {}),
    },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
      specialties: { include: { specialty: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ doctors });
}
