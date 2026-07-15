import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [
    totalPatients,
    totalDoctors,
    pendingDoctors,
    totalAppointments,
    appointmentsThisMonth,
    monthPayments,
    allTimePayments,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "PATIENT" } }),
    prisma.doctorProfile.count({ where: { status: "APPROVED" } }),
    prisma.doctorProfile.count({ where: { status: "PENDING" } }),
    prisma.appointment.count(),
    prisma.appointment.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.payment.findMany({ where: { status: "PAID", paidAt: { gte: startOfMonth } } }),
    prisma.payment.findMany({ where: { status: "PAID" } }),
  ]);

  const monthRevenue = monthPayments.reduce((sum, p) => sum + Number(p.commissionAmount), 0);
  const totalRevenue = allTimePayments.reduce((sum, p) => sum + Number(p.commissionAmount), 0);

  return NextResponse.json({
    totalPatients,
    totalDoctors,
    pendingDoctors,
    totalAppointments,
    appointmentsThisMonth,
    monthRevenue,
    totalRevenue,
  });
}
