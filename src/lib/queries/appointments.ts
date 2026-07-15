"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface AppointmentListItem {
  id: string;
  scheduledAt: string;
  durationMinutes: number;
  status: string;
  reasonForVisit: string | null;
  videoRoomUrl: string | null;
  patient: { id: string; name: string; avatarUrl: string | null };
  doctor: {
    id: string;
    name: string;
    avatarUrl: string | null;
    doctorProfile?: { specialties: { specialty: { nameEs: string; nameEn: string } }[] } | null;
  };
  payment: { status: string; amount: string; currency: string } | null;
}

export function useAppointments(status?: string) {
  return useQuery({
    queryKey: ["appointments", status ?? "all"],
    queryFn: async (): Promise<AppointmentListItem[]> => {
      const params = status ? `?status=${status}` : "";
      const res = await fetch(`/api/appointments${params}`);
      if (!res.ok) throw new Error("Failed to load appointments");
      const data = await res.json();
      return data.appointments;
    },
  });
}

export function useAppointment(id: string) {
  return useQuery({
    queryKey: ["appointment", id],
    queryFn: async () => {
      const res = await fetch(`/api/appointments/${id}`);
      if (!res.ok) throw new Error("Failed to load appointment");
      const data = await res.json();
      return data.appointment;
    },
    enabled: !!id,
    // Poll while confirmed so the patient sees "doctor joined the call" live, without a manual refresh.
    refetchInterval: (query) => (query.state.data?.status === "CONFIRMED" ? 6000 : false),
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { doctorId: string; scheduledAt: string; reasonForVisit?: string }) => {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to create appointment");
      return (await res.json()).appointment;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["appointments"] }),
  });
}

export function useCheckout() {
  return useMutation({
    mutationFn: async (appointmentId: string) => {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Checkout failed");
      return res.json() as Promise<{ url?: string; demoMode?: boolean }>;
    },
  });
}

function useAppointmentAction(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Action failed");
      return (await res.json()).appointment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointment", id] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });
}

export function useCancelAppointment(id: string) {
  const mutation = useAppointmentAction(id);
  return {
    ...mutation,
    mutate: (cancelReason?: string) => mutation.mutate({ action: "cancel", cancelReason }),
    mutateAsync: (cancelReason?: string) => mutation.mutateAsync({ action: "cancel", cancelReason }),
  };
}

export function useRescheduleAppointment(id: string) {
  const mutation = useAppointmentAction(id);
  return {
    ...mutation,
    mutate: (scheduledAt: string) => mutation.mutate({ action: "reschedule", scheduledAt }),
    mutateAsync: (scheduledAt: string) => mutation.mutateAsync({ action: "reschedule", scheduledAt }),
  };
}

export function useCompleteAppointment(id: string) {
  const mutation = useAppointmentAction(id);
  return {
    ...mutation,
    mutate: () => mutation.mutate({ action: "complete" }),
    mutateAsync: () => mutation.mutateAsync({ action: "complete" }),
  };
}

export function useApproveAppointment(id: string) {
  const mutation = useAppointmentAction(id);
  return {
    ...mutation,
    mutate: () => mutation.mutate({ action: "approve" }),
    mutateAsync: () => mutation.mutateAsync({ action: "approve" }),
  };
}

export function useDeclineAppointment(id: string) {
  const mutation = useAppointmentAction(id);
  return {
    ...mutation,
    mutate: (cancelReason?: string) => mutation.mutate({ action: "decline", cancelReason }),
    mutateAsync: (cancelReason?: string) => mutation.mutateAsync({ action: "decline", cancelReason }),
  };
}
