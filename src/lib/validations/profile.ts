import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(30),
});

export const updateDoctorProfileSchema = updateProfileSchema.extend({
  bio: z.string().max(2000).optional(),
  yearsExperience: z.coerce.number().int().min(0).max(70).optional(),
  consultationFee: z.coerce.number().min(0).max(10000).optional(),
  durationMinutes: z.coerce.number().int().min(10).max(180).optional(),
  specialtyIds: z.array(z.string().uuid()).min(1).optional(),
});
