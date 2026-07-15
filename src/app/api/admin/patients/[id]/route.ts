import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { isActive } = await request.json();

  const patient = await prisma.user.findUnique({ where: { id, role: "PATIENT" } });
  if (!patient) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const updated = await prisma.user.update({ where: { id }, data: { isActive: Boolean(isActive) } });
  return NextResponse.json({ patient: updated });
}
