"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const res = await fetch("/api/admin/stats");
      if (!res.ok) throw new Error("Failed to load stats");
      return res.json();
    },
  });
}

export function useAdminDoctors(status?: string) {
  return useQuery({
    queryKey: ["admin-doctors", status ?? "all"],
    queryFn: async () => {
      const params = status ? `?status=${status}` : "";
      const res = await fetch(`/api/admin/doctors${params}`);
      if (!res.ok) throw new Error("Failed to load doctors");
      return (await res.json()).doctors;
    },
  });
}

export function useDoctorApprovalAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      doctorId,
      action,
      rejectionReason,
    }: {
      doctorId: string;
      action: "approve" | "reject";
      rejectionReason?: string;
    }) => {
      const res = await fetch(`/api/admin/doctors/${doctorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, rejectionReason }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Action failed");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-doctors"] }),
  });
}

export function useAdminPatients() {
  return useQuery({
    queryKey: ["admin-patients"],
    queryFn: async () => {
      const res = await fetch("/api/admin/patients");
      if (!res.ok) throw new Error("Failed to load patients");
      return (await res.json()).patients;
    },
  });
}

export function useTogglePatientActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ patientId, isActive }: { patientId: string; isActive: boolean }) => {
      const res = await fetch(`/api/admin/patients/${patientId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      });
      if (!res.ok) throw new Error("Failed to update patient");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-patients"] }),
  });
}

export function useAdminSpecialtiesMutations() {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: async (input: { nameEs: string; nameEn: string; slug: string }) => {
      const res = await fetch("/api/admin/specialties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to create specialty");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["specialties"] }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/specialties/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete specialty");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["specialties"] }),
  });

  return { create, remove };
}

export function useAdminAppointments(status?: string) {
  return useQuery({
    queryKey: ["admin-appointments", status ?? "all"],
    queryFn: async () => {
      const params = status ? `?status=${status}` : "";
      const res = await fetch(`/api/admin/appointments${params}`);
      if (!res.ok) throw new Error("Failed to load appointments");
      return (await res.json()).appointments;
    },
  });
}

export function useAdminCancelAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, cancelReason }: { id: string; cancelReason?: string }) => {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cancelReason }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to cancel");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-appointments"] }),
  });
}

export function useAdminPayments() {
  return useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () => {
      const res = await fetch("/api/admin/payments");
      if (!res.ok) throw new Error("Failed to load payments");
      return res.json() as Promise<{ payments: unknown[]; totals: { gross: number; commission: number } }>;
    },
  });
}

export function useCommissionSetting() {
  return useQuery({
    queryKey: ["admin-commission"],
    queryFn: async () => {
      const res = await fetch("/api/admin/commissions");
      if (!res.ok) throw new Error("Failed to load commission setting");
      return (await res.json()).setting as { percentage: string };
    },
  });
}

export function useUpdateCommission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (percentage: number) => {
      const res = await fetch("/api/admin/commissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ percentage }),
      });
      if (!res.ok) throw new Error("Failed to update commission");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-commission"] }),
  });
}
