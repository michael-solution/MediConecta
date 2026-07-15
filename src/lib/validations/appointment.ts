import { z } from "zod";

export const createAppointmentSchema = z.object({
  doctorId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
  reasonForVisit: z.string().max(1000).optional(),
});

export const cancelAppointmentSchema = z.object({
  action: z.literal("cancel"),
  cancelReason: z.string().max(500).optional(),
});

export const rescheduleAppointmentSchema = z.object({
  action: z.literal("reschedule"),
  scheduledAt: z.string().datetime(),
});

export const completeAppointmentSchema = z.object({
  action: z.literal("complete"),
});

export const approveAppointmentSchema = z.object({
  action: z.literal("approve"),
});

export const declineAppointmentSchema = z.object({
  action: z.literal("decline"),
  cancelReason: z.string().max(500).optional(),
});

export const appointmentActionSchema = z.discriminatedUnion("action", [
  cancelAppointmentSchema,
  rescheduleAppointmentSchema,
  completeAppointmentSchema,
  approveAppointmentSchema,
  declineAppointmentSchema,
]);
