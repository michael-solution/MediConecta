import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

const DOCUMENTS_BUCKET = "documents";
const MAX_SIZE_BYTES = 15 * 1024 * 1024;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOCTOR") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const appointmentId = formData.get("appointmentId");

  if (!(file instanceof File) || typeof appointmentId !== "string") {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "file_too_large" }, { status: 400 });
  }

  const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
  if (!appointment || appointment.doctorId !== user.id) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const storagePath = `appointments/${appointmentId}/${Date.now()}-${file.name}`;
  const admin = createAdminClient();
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await admin.storage
    .from(DOCUMENTS_BUCKET)
    .upload(storagePath, arrayBuffer, { contentType: file.type });

  if (uploadError) {
    console.error("Document upload failed", uploadError);
    return NextResponse.json({ error: "upload_failed" }, { status: 500 });
  }

  const document = await prisma.document.create({
    data: {
      appointmentId,
      uploadedById: user.id,
      patientId: appointment.patientId,
      storagePath,
      fileName: file.name,
      fileType: file.type,
      sizeBytes: file.size,
    },
  });

  return NextResponse.json({ document }, { status: 201 });
}
