import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1).email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof loginSchema>;

const baseRegisterSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().min(1).email(),
  phone: z.string().min(6).max(30),
  password: z.string().min(8).max(72),
  locale: z.enum(["es", "en"]),
});

export const registerPatientSchema = baseRegisterSchema.extend({
  role: z.literal("PATIENT"),
});

export const registerDoctorSchema = baseRegisterSchema.extend({
  role: z.literal("DOCTOR"),
  licenseNumber: z.string().min(2).max(60),
  bio: z.string().max(2000).optional(),
  yearsExperience: z.coerce.number().int().min(0).max(70).optional(),
  consultationFee: z.coerce.number().min(0).max(10000),
  specialtyIds: z.array(z.string().uuid()).min(1),
});

export const registerSchema = z.discriminatedUnion("role", [
  registerPatientSchema,
  registerDoctorSchema,
]);
export type RegisterInput = z.infer<typeof registerSchema>;
/** Pre-coercion shape (e.g. numeric fields as raw form strings) — use this for useForm()'s generic. */
export type RegisterFormInput = z.input<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().min(1).email(),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8).max(72),
    confirmPassword: z.string().min(8).max(72),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "passwordMismatch",
  });
