"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface AvailabilityWindow {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export function useMyAvailability() {
  return useQuery({
    queryKey: ["doctor-schedule"],
    queryFn: async (): Promise<AvailabilityWindow[]> => {
      const res = await fetch("/api/doctor/schedule");
      if (!res.ok) throw new Error("Failed to load schedule");
      return (await res.json()).availability;
    },
  });
}

export function useAddAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { dayOfWeek: number; startTime: string; endTime: string }) => {
      const res = await fetch("/api/doctor/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to add window");
      return (await res.json()).availability;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["doctor-schedule"] }),
  });
}

export function useDeleteAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/doctor/schedule/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete window");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["doctor-schedule"] }),
  });
}

export interface DoctorPatient {
  patient: { id: string; name: string; email: string; phone: string | null; avatarUrl: string | null };
  appointmentCount: number;
  lastVisit: string;
}

export function useMyPatients() {
  return useQuery({
    queryKey: ["doctor-patients"],
    queryFn: async (): Promise<DoctorPatient[]> => {
      const res = await fetch("/api/doctor/patients");
      if (!res.ok) throw new Error("Failed to load patients");
      return (await res.json()).patients;
    },
  });
}

export interface EarningsPayment {
  id: string;
  amount: string;
  doctorEarning: string;
  currency: string;
  paidAt: string;
  appointment: { patient: { name: string }; scheduledAt: string };
}

export function useMyEarnings() {
  return useQuery({
    queryKey: ["doctor-earnings"],
    queryFn: async (): Promise<{
      totalEarnings: number;
      monthEarnings: number;
      consultationCount: number;
      payments: EarningsPayment[];
    }> => {
      const res = await fetch("/api/doctor/earnings");
      if (!res.ok) throw new Error("Failed to load earnings");
      return res.json();
    },
  });
}
