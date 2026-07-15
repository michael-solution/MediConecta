import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOCTOR") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const payments = await prisma.payment.findMany({
    where: { appointment: { doctorId: user.id }, status: "PAID" },
    include: { appointment: { include: { patient: { select: { name: true } } } } },
    orderBy: { paidAt: "desc" },
  });

  const totalEarnings = payments.reduce((sum, p) => sum + Number(p.doctorEarning), 0);
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const monthEarnings = payments
    .filter((p) => p.paidAt && p.paidAt >= startOfMonth)
    .reduce((sum, p) => sum + Number(p.doctorEarning), 0);

  return NextResponse.json({
    totalEarnings,
    monthEarnings,
    consultationCount: payments.length,
    payments,
  });
}
