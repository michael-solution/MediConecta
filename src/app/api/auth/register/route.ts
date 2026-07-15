import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAnonClient, createAdminClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validations/auth";
import { notify } from "@/lib/notifications";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = registerSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
  }

  const input = parsed.data;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const supabase = createAnonClient();
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        name: input.name,
        role: input.role,
        ...(input.role === "DOCTOR" ? { doctorStatus: "PENDING" } : {}),
      },
      emailRedirectTo: `${appUrl}/${input.locale}/verify-email`,
    },
  });

  if (signUpError || !signUpData.user) {
    const message = signUpError?.message ?? "signup_failed";
    const status = message.toLowerCase().includes("already registered") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }

  const userId = signUpData.user.id;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id: userId,
          email: input.email,
          name: input.name,
          phone: input.phone,
          role: input.role,
          locale: input.locale,
        },
      });

      if (input.role === "DOCTOR") {
        await tx.doctorProfile.create({
          data: {
            userId,
            licenseNumber: input.licenseNumber,
            bio: input.bio,
            yearsExperience: input.yearsExperience,
            consultationFee: input.consultationFee,
            status: "PENDING",
            specialties: {
              create: input.specialtyIds.map((specialtyId) => ({ specialtyId })),
            },
          },
        });
      }
    });
  } catch (err) {
    // Roll back the orphaned Supabase auth user so a retry with the same email can succeed.
    const admin = createAdminClient();
    await admin.auth.admin.deleteUser(userId).catch(() => {});
    console.error("Registration DB write failed", err);
    return NextResponse.json({ error: "registration_failed" }, { status: 500 });
  }

  await notify({
    userId,
    type: "ACCOUNT_REGISTERED",
    locale: input.locale,
    data: { name: input.name },
  });

  return NextResponse.json({
    success: true,
    role: input.role,
    needsApproval: input.role === "DOCTOR",
  });
}
