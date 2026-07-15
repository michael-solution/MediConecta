"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: "PATIENT" | "DOCTOR" | "ADMIN";
  locale: string;
  phone: string | null;
  avatarUrl: string | null;
  dateOfBirth: string | null;
  bloodType: string | null;
  allergies: string | null;
  medicalHistory: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: async (): Promise<CurrentUser | null> => {
      const res = await fetch("/api/me");
      if (!res.ok) return null;
      const data = await res.json();
      return data.user;
    },
    staleTime: 60 * 1000,
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/profile/avatar", { method: "POST", body: formData });
      if (!res.ok) throw new Error((await res.json()).error ?? "Upload failed");
      return (await res.json()).avatarUrl as string;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
}
