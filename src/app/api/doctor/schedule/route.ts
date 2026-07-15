import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createAvailabilitySchema } from "@/lib/validations/availability";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOCTOR") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const availability = await prisma.doctorAvailability.findMany({
    where: { doctorId: user.id },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });

  return NextResponse.json({ availability });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOCTOR") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = createAvailabilitySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
  }

  const overlapping = await prisma.doctorAvailability.findFirst({
    where: {
      doctorId: user.id,
      dayOfWeek: parsed.data.dayOfWeek,
      startTime: { lt: parsed.data.endTime },
      endTime: { gt: parsed.data.startTime },
    },
  });
  if (overlapping) {
    return NextResponse.json({ error: "overlapping_window" }, { status: 409 });
  }

  const created = await prisma.doctorAvailability.create({
    data: { doctorId: user.id, ...parsed.data },
  });

  return NextResponse.json({ availability: created }, { status: 201 });
}
