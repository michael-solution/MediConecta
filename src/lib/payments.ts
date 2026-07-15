import "server-only";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notifications";
import { formatCurrency } from "@/lib/utils";

/**
 * Marks an appointment's payment as PAID and completes it. Payment happens after the
 * consultation in this flow (the doctor approves the request and the video room is created
 * up front; the patient only pays once the doctor marks the consultation complete), so this
 * does not touch appointment status beyond the final COMPLETED transition.
 */
export async function confirmAppointmentPayment(
  appointmentId: string,
  stripeIds?: { stripeSessionId?: string; stripePaymentIntentId?: string }
) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      patient: true,
      doctor: { include: { doctorProfile: true } },
    },
  });

  if (!appointment || !appointment.doctor.doctorProfile) {
    throw new Error("Appointment or doctor profile not found");
  }

  if (appointment.status === "COMPLETED") {
    return appointment;
  }

  const commissionSetting = await prisma.commissionSetting.findUnique({ where: { id: 1 } });
  const commissionRate = commissionSetting ? Number(commissionSetting.percentage) : 15;

  const amount = Number(appointment.doctor.doctorProfile.consultationFee);
  const commissionAmount = Math.round(amount * (commissionRate / 100) * 100) / 100;
  const doctorEarning = Math.round((amount - commissionAmount) * 100) / 100;
  const currency = appointment.doctor.doctorProfile.currency;

  await prisma.payment.upsert({
    where: { appointmentId },
    create: {
      appointmentId,
      amount,
      currency,
      commissionAmount,
      doctorEarning,
      status: "PAID",
      paidAt: new Date(),
      stripeSessionId: stripeIds?.stripeSessionId,
      stripePaymentIntentId: stripeIds?.stripePaymentIntentId,
    },
    update: {
      status: "PAID",
      paidAt: new Date(),
      stripeSessionId: stripeIds?.stripeSessionId,
      stripePaymentIntentId: stripeIds?.stripePaymentIntentId,
    },
  });

  const updated = await prisma.appointment.update({
    where: { id: appointmentId },
    data: { status: "COMPLETED" },
  });

  await notify({
    userId: appointment.patientId,
    type: "PAYMENT_CONFIRMATION",
    appointmentId,
    locale: appointment.patient.locale as "es" | "en",
    data: { counterpartName: appointment.doctor.name, amount: formatCurrency(amount, currency) },
  });

  return updated;
}
