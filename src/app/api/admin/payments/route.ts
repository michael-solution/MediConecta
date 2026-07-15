import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const payments = await prisma.payment.findMany({
    include: {
      appointment: {
        include: {
          patient: { select: { name: true } },
          doctor: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const totals = payments.reduce(
    (acc, p) => {
      if (p.status === "PAID") {
        acc.gross += Number(p.amount);
        acc.commission += Number(p.commissionAmount);
      }
      return acc;
    },
    { gross: 0, commission: 0 }
  );

  return NextResponse.json({ payments, totals });
}
