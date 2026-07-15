import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { notify } from "@/lib/notifications";

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve") }),
  z.object({ action: z.literal("reject"), rejectionReason: z.string().max(500).optional() }),
]);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const json = await request.json();
  const parsed = actionSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: id },
    include: { user: true },
  });
  if (!doctorProfile) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const newStatus = parsed.data.action === "approve" ? "APPROVED" : "REJECTED";

  await prisma.doctorProfile.update({
    where: { userId: id },
    data: {
      status: newStatus,
      rejectionReason: parsed.data.action === "reject" ? parsed.data.rejectionReason : null,
    },
  });

  const admin = createAdminClient();
  const { data: authUser } = await admin.auth.admin.getUserById(id);
  await admin.auth.admin.updateUserById(id, {
    user_metadata: { ...authUser?.user?.user_metadata, doctorStatus: newStatus },
  });

  await notify({
    userId: id,
    type: newStatus === "APPROVED" ? "DOCTOR_APPROVED" : "DOCTOR_REJECTED",
    locale: doctorProfile.user.locale as "es" | "en",
    data: { name: doctorProfile.user.name, reason: parsed.data.action === "reject" ? parsed.data.rejectionReason ?? "" : "" },
  });

  return NextResponse.json({ success: true, status: newStatus });
}
