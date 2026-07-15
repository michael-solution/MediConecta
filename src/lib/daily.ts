import "server-only";

const DAILY_API_BASE = "https://api.daily.co/v1";

export const isDailyConfigured = Boolean(process.env.DAILY_API_KEY);

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.DAILY_API_KEY}`,
    "Content-Type": "application/json",
  };
}

/** Creates a private Daily.co room for an appointment. The doctor may start the call at any
 *  time once the appointment is confirmed — the room has no "not before" restriction — and
 *  stays open until well past the scheduled end time. */
export async function createRoomForAppointment(appointmentId: string, scheduledAt: Date, durationMinutes: number) {
  if (!isDailyConfigured) return null;

  const nowSeconds = Math.floor(Date.now() / 1000);
  const naturalExp = Math.floor(scheduledAt.getTime() / 1000) + durationMinutes * 60 + 60 * 60; // +1h buffer past end
  // Rooms can be created lazily well after the original scheduled time (e.g. a call room
  // created on first join for an appointment confirmed before Daily was configured) — Daily
  // rejects any exp in the past, so always give the room at least 30 more minutes from now.
  const exp = Math.max(naturalExp, nowSeconds + 30 * 60);

  const res = await fetch(`${DAILY_API_BASE}/rooms`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      name: `appt-${appointmentId}`,
      privacy: "private",
      properties: {
        exp,
        enable_chat: true,
        enable_screenshare: true,
        max_participants: 2,
      },
    }),
  });

  if (!res.ok) {
    console.error("Daily.co room creation failed", await res.text());
    return null;
  }

  const room = await res.json();
  return { name: room.name as string, url: room.url as string };
}

/** Issues a scoped meeting token so only the appointment's patient/doctor can join, identified by name. */
export async function createMeetingToken(roomName: string, userName: string, isOwner: boolean) {
  if (!isDailyConfigured) return null;

  const res = await fetch(`${DAILY_API_BASE}/meeting-tokens`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      properties: {
        room_name: roomName,
        user_name: userName,
        is_owner: isOwner,
      },
    }),
  });

  if (!res.ok) {
    console.error("Daily.co token creation failed", await res.text());
    return null;
  }

  const data = await res.json();
  return data.token as string;
}
