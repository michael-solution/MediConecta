import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(30),
  dateOfBirth: z.string().max(10).optional().nullable(),
  bloodType: z.string().max(10).optional().nullable(),
  allergies: z.string().max(1000).optional().nullable(),
  medicalHistory: z.string().max(4000).optional().nullable(),
  emergencyContactName: z.string().max(120).optional().nullable(),
  emergencyContactPhone: z.string().max(30).optional().nullable(),
});

export const updateDoctorProfileSchema = updateProfileSchema.extend({
  bio: z.string().max(2000).optional(),
  yearsExperience: z.coerce.number().int().min(0).max(70).optional(),
  consultationFee: z.coerce.number().min(0).max(10000).optional(),
  durationMinutes: z.coerce.number().int().min(10).max(180).optional(),
  specialtyIds: z.array(z.string().uuid()).min(1).optional(),
});
