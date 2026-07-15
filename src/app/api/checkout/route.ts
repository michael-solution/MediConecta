import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { confirmAppointmentPayment } from "@/lib/payments";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "PATIENT") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { appointmentId } = await request.json();

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { doctor: { include: { doctorProfile: true } } },
  });

  if (!appointment || appointment.patientId !== user.id) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (appointment.status !== "PENDING_PAYMENT") {
    return NextResponse.json({ error: "not_payable" }, { status: 409 });
  }

  const fee = Number(appointment.doctor.doctorProfile?.consultationFee ?? 0);
  const currency = appointment.doctor.doctorProfile?.currency ?? "usd";

  if (!isStripeConfigured || !stripe) {
    // Demo mode: no live payment gateway configured yet — auto-confirm so the booking → video flow stays testable end to end.
    await confirmAppointmentPayment(appointmentId);
    return NextResponse.json({ demoMode: true });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  const locale = user.locale || "es";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    customer_email: user.email,
    line_items: [
      {
        price_data: {
          currency,
          unit_amount: Math.round(fee * 100),
          product_data: {
            name: `Consultation with Dr. ${appointment.doctor.name}`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: { appointmentId },
    success_url: `${appUrl}/${locale}/patient/appointments/${appointmentId}?payment=success`,
    cancel_url: `${appUrl}/${locale}/patient/appointments/${appointmentId}?payment=cancelled`,
  });

  return NextResponse.json({ url: session.url });
}
