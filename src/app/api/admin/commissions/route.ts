import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const setting = await prisma.commissionSetting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, percentage: 15 },
  });

  return NextResponse.json({ setting });
}

const updateSchema = z.object({ percentage: z.coerce.number().min(0).max(100) });

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const setting = await prisma.commissionSetting.upsert({
    where: { id: 1 },
    update: { percentage: parsed.data.percentage },
    create: { id: 1, percentage: parsed.data.percentage },
  });

  return NextResponse.json({ setting });
}
