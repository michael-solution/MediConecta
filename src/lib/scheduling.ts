import "server-only";
import { prisma } from "@/lib/prisma";

/** MVP targets Honduras only, which uses a fixed UTC-6 offset year-round (no DST). */
const HONDURAS_OFFSET = "-06:00";
const MIN_LEAD_MINUTES = 60;

function timeToMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number) {
  const h = Math.floor(mins / 60)
    .toString()
    .padStart(2, "0");
  const m = (mins % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

/** Returns available slot start times (UTC ISO strings) for a doctor on a given YYYY-MM-DD date. */
export async function getAvailableSlots(doctorId: string, dateStr: string) {
  const profile = await prisma.doctorProfile.findUnique({
    where: { userId: doctorId },
    select: { durationMinutes: true },
  });
  if (!profile) return [];

  const dayOfWeek = new Date(`${dateStr}T00:00:00${HONDURAS_OFFSET}`).getUTCDay();

  const availability = await prisma.doctorAvailability.findMany({
    where: { doctorId, dayOfWeek },
  });
  if (availability.length === 0) return [];

  const dayStart = new Date(`${dateStr}T00:00:00${HONDURAS_OFFSET}`);
  const dayEnd = new Date(`${dateStr}T23:59:59${HONDURAS_OFFSET}`);

  // CONFIRMED holds the slot once the doctor has approved it; PENDING_APPROVAL holds it while
  // awaiting the doctor's decision. PENDING_PAYMENT is a post-consultation state (that
  // appointment's original time has already passed) and no longer competes for the slot.
  const bookedAppointments = await prisma.appointment.findMany({
    where: {
      doctorId,
      scheduledAt: { gte: dayStart, lte: dayEnd },
      status: { in: ["CONFIRMED", "PENDING_APPROVAL"] },
    },
    select: { scheduledAt: true, durationMinutes: true },
  });

  const duration = profile.durationMinutes;
  const now = new Date();
  const minStart = new Date(now.getTime() + MIN_LEAD_MINUTES * 60 * 1000);

  const slots: string[] = [];

  for (const window of availability) {
    const startMin = timeToMinutes(window.startTime);
    const endMin = timeToMinutes(window.endTime);

    for (let t = startMin; t + duration <= endMin; t += duration) {
      const slotStart = new Date(`${dateStr}T${minutesToTime(t)}:00${HONDURAS_OFFSET}`);
      const slotEnd = new Date(slotStart.getTime() + duration * 60 * 1000);

      if (slotStart < minStart) continue;

      const overlaps = bookedAppointments.some((appt) => {
        const apptEnd = new Date(appt.scheduledAt.getTime() + appt.durationMinutes * 60 * 1000);
        return slotStart < apptEnd && appt.scheduledAt < slotEnd;
      });

      if (!overlaps) slots.push(slotStart.toISOString());
    }
  }

  return slots;
}
