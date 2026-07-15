import "server-only";
import { prisma } from "@/lib/prisma";
import type { NotificationType } from "@prisma/client";

type Locale = "es" | "en";
type TemplateData = Record<string, string | number>;

interface NotifyParams {
  userId: string;
  type: NotificationType;
  appointmentId?: string;
  locale?: Locale;
  data?: TemplateData;
}

type Template = (data: TemplateData) => { subject: string; body: string };

/**
 * All non-Supabase-native email triggers required by the spec. Each renders a real subject/body
 * so this is a one-line swap to a provider (e.g. Resend) later — only `sendEmail` below changes.
 */
const templates: Record<NotificationType, Record<Locale, Template>> = {
  ACCOUNT_REGISTERED: {
    es: (d) => ({
      subject: "¡Bienvenido a MediConecta!",
      body: `Hola ${d.name}, tu cuenta ha sido creada exitosamente. Ya puedes explorar la plataforma.`,
    }),
    en: (d) => ({
      subject: "Welcome to MediConecta!",
      body: `Hi ${d.name}, your account has been created successfully. You can now explore the platform.`,
    }),
  },
  EMAIL_VERIFICATION: {
    es: (d) => ({
      subject: "Verifica tu correo electrónico",
      body: `Hola ${d.name}, por favor verifica tu correo para activar tu cuenta.`,
    }),
    en: (d) => ({
      subject: "Verify your email address",
      body: `Hi ${d.name}, please verify your email to activate your account.`,
    }),
  },
  APPOINTMENT_CONFIRMATION: {
    es: (d) => ({
      subject: "Cita confirmada",
      body: `Tu cita con ${d.counterpartName} el ${d.date} ha sido confirmada.`,
    }),
    en: (d) => ({
      subject: "Appointment confirmed",
      body: `Your appointment with ${d.counterpartName} on ${d.date} has been confirmed.`,
    }),
  },
  APPOINTMENT_REMINDER_24H: {
    es: (d) => ({
      subject: "Recordatorio: cita en 24 horas",
      body: `Recuerda tu cita con ${d.counterpartName} mañana, ${d.date}.`,
    }),
    en: (d) => ({
      subject: "Reminder: appointment in 24 hours",
      body: `Reminder: your appointment with ${d.counterpartName} is tomorrow, ${d.date}.`,
    }),
  },
  APPOINTMENT_REMINDER_1H: {
    es: (d) => ({
      subject: "Recordatorio: cita en 1 hora",
      body: `Tu cita con ${d.counterpartName} comienza en 1 hora (${d.date}).`,
    }),
    en: (d) => ({
      subject: "Reminder: appointment in 1 hour",
      body: `Your appointment with ${d.counterpartName} starts in 1 hour (${d.date}).`,
    }),
  },
  APPOINTMENT_CANCELLATION: {
    es: (d) => ({
      subject: "Cita cancelada",
      body: `Tu cita con ${d.counterpartName} del ${d.date} ha sido cancelada. ${d.reason ?? ""}`,
    }),
    en: (d) => ({
      subject: "Appointment cancelled",
      body: `Your appointment with ${d.counterpartName} on ${d.date} has been cancelled. ${d.reason ?? ""}`,
    }),
  },
  APPOINTMENT_RESCHEDULED: {
    es: (d) => ({
      subject: "Cita reprogramada",
      body: `Tu cita con ${d.counterpartName} fue reprogramada para el ${d.date}.`,
    }),
    en: (d) => ({
      subject: "Appointment rescheduled",
      body: `Your appointment with ${d.counterpartName} was rescheduled to ${d.date}.`,
    }),
  },
  PAYMENT_CONFIRMATION: {
    es: (d) => ({
      subject: "Pago confirmado",
      body: `Recibimos tu pago de ${d.amount} por la consulta con ${d.counterpartName}.`,
    }),
    en: (d) => ({
      subject: "Payment confirmed",
      body: `We received your payment of ${d.amount} for the consultation with ${d.counterpartName}.`,
    }),
  },
  CONSULTATION_COMPLETED: {
    es: (d) => ({
      subject: "Consulta completada",
      body: `Tu consulta con ${d.counterpartName} ha finalizado. Ya puedes ver los documentos disponibles y completar el pago de la consulta.`,
    }),
    en: (d) => ({
      subject: "Consultation completed",
      body: `Your consultation with ${d.counterpartName} has ended. Any documents shared are now available, and payment for the consultation is now due.`,
    }),
  },
  PASSWORD_RECOVERY: {
    es: (d) => ({
      subject: "Recupera tu contraseña",
      body: `Hola ${d.name}, sigue el enlace enviado por Supabase para restablecer tu contraseña.`,
    }),
    en: (d) => ({
      subject: "Reset your password",
      body: `Hi ${d.name}, follow the link sent by Supabase to reset your password.`,
    }),
  },
  DOCTOR_APPROVED: {
    es: (d) => ({
      subject: "¡Tu perfil médico fue aprobado!",
      body: `Hola Dr(a). ${d.name}, tu perfil ha sido aprobado. Ya puedes configurar tu horario y recibir pacientes.`,
    }),
    en: (d) => ({
      subject: "Your doctor profile was approved!",
      body: `Hi Dr. ${d.name}, your profile has been approved. You can now set your schedule and receive patients.`,
    }),
  },
  DOCTOR_REJECTED: {
    es: (d) => ({
      subject: "Actualización sobre tu solicitud",
      body: `Hola ${d.name}, tu solicitud no fue aprobada. Motivo: ${d.reason ?? "No especificado"}.`,
    }),
    en: (d) => ({
      subject: "Update on your application",
      body: `Hi ${d.name}, your application was not approved. Reason: ${d.reason ?? "Not specified"}.`,
    }),
  },
  NEW_BOOKING_NOTIFICATION: {
    es: (d) => ({
      subject: "Nueva solicitud de cita",
      body: `${d.counterpartName} solicitó una cita contigo el ${d.date}. Revisa la solicitud para aprobarla o rechazarla.`,
    }),
    en: (d) => ({
      subject: "New appointment request",
      body: `${d.counterpartName} requested an appointment with you on ${d.date}. Review the request to approve or decline it.`,
    }),
  },
  DOCTOR_JOINED_CALL: {
    es: (d) => ({
      subject: "Tu médico está en la videoconsulta",
      body: `Dr(a). ${d.counterpartName} ya se unió a la videoconsulta y te está esperando. Únete ahora para comenzar tu consulta.`,
    }),
    en: (d) => ({
      subject: "Your doctor has joined the video call",
      body: `Dr. ${d.counterpartName} has joined the video call and is waiting for you. Join now to start your consultation.`,
    }),
  },
};

/** Records + "sends" (console-logged stub) a notification. Swap the console.log for a real provider later. */
export async function notify({ userId, type, appointmentId, locale = "es", data = {} }: NotifyParams) {
  const { subject, body } = templates[type][locale](data);

  await prisma.notificationLog.create({
    data: { userId, type, appointmentId, subject, body, channel: "email" },
  });

  console.log(`[EMAIL STUB] type=${type} to=${userId}\nsubject: ${subject}\nbody: ${body}`);
}
