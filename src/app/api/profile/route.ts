import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { updateProfileSchema, updateDoctorProfileSchema } from "@/lib/validations/profile";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const json = await request.json();
  let name: string;

  if (user.role !== "DOCTOR") {
    const parsed = updateProfileSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
    }
    const { dateOfBirth, ...rest } = parsed.data;
    name = parsed.data.name;
    await prisma.user.update({
      where: { id: user.id },
      data: { ...rest, dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : dateOfBirth === null ? null : undefined },
    });
  } else {
    const parsed = updateDoctorProfileSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { phone, bio, yearsExperience, consultationFee, durationMinutes, specialtyIds } = parsed.data;
    name = parsed.data.name;

    await prisma.user.update({ where: { id: user.id }, data: { name, phone } });

    await prisma.doctorProfile.update({
      where: { userId: user.id },
      data: {
        ...(bio !== undefined ? { bio } : {}),
        ...(yearsExperience !== undefined ? { yearsExperience } : {}),
        ...(consultationFee !== undefined ? { consultationFee } : {}),
        ...(durationMinutes !== undefined ? { durationMinutes } : {}),
        ...(specialtyIds
          ? {
              specialties: {
                deleteMany: {},
                create: specialtyIds.map((specialtyId) => ({ specialtyId })),
              },
            }
          : {}),
      },
    });
  }

  // Keep Supabase's user_metadata name in sync (used for greetings without a DB round trip).
  const admin = createAdminClient();
  const { data: authUser } = await admin.auth.admin.getUserById(user.id);
  await admin.auth.admin.updateUserById(user.id, {
    user_metadata: { ...authUser?.user?.user_metadata, name },
  });

  return NextResponse.json({ success: true });
}
