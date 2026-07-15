import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createMeetingToken, createRoomForAppointment, isDailyConfigured } from "@/lib/daily";
import { notify } from "@/lib/notifications";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { appointmentId } = await request.json();

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { patient: true, doctor: true },
  });
  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const isParticipant = appointment.patientId === user.id || appointment.doctorId === user.id;
  if (!isParticipant) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  if (appointment.status !== "CONFIRMED") {
    return NextResponse.json({ error: "call_not_ready" }, { status: 409 });
  }

  if (!isDailyConfigured) {
    return NextResponse.json({ error: "video_not_configured" }, { status: 503 });
  }

  // The doctor can start the call whenever they like — not gated to a time window around
  // scheduledAt. The patient is notified once the doctor joins and can join immediately too.

  // Confirmed appointments booked before Daily was configured (or where room creation
  // failed at confirmation time) won't have a room yet — create one lazily on first join.
  let videoRoomName = appointment.videoRoomName;
  let videoRoomUrl = appointment.videoRoomUrl;

  if (!videoRoomName) {
    const room = await createRoomForAppointment(appointment.id, appointment.scheduledAt, appointment.durationMinutes);
    if (!room) {
      return NextResponse.json({ error: "video_not_configured" }, { status: 503 });
    }
    videoRoomName = room.name;
    videoRoomUrl = room.url;
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { videoRoomName, videoRoomUrl },
    });
  }

  const isDoctor = appointment.doctorId === user.id;

  if (isDoctor && !appointment.doctorJoinedAt) {
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { doctorJoinedAt: new Date() },
    });

    await notify({
      userId: appointment.patientId,
      type: "DOCTOR_JOINED_CALL",
      appointmentId: appointment.id,
      locale: appointment.patient.locale as "es" | "en",
      data: { counterpartName: appointment.doctor.name },
    });
  }

  const token = await createMeetingToken(videoRoomName, user.name, isDoctor);

  return NextResponse.json({ token, roomUrl: videoRoomUrl });
}
