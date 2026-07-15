import { z } from "zod";

export const specialtySchema = z.object({
  nameEs: z.string().min(2).max(100),
  nameEn: z.string().min(2).max(100),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "slug must be lowercase alphanumeric with hyphens"),
  icon: z.string().max(50).optional(),
});
