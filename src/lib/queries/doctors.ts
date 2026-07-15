"use client";

import { useQuery } from "@tanstack/react-query";

export interface DoctorListItem {
  userId: string;
  bio: string | null;
  yearsExperience: number | null;
  consultationFee: string;
  currency: string;
  user: { id: string; name: string; avatarUrl: string | null };
  specialties: { specialty: { id: string; nameEs: string; nameEn: string; slug: string } }[];
}

export interface DoctorDetail extends DoctorListItem {
  licenseNumber: string;
  durationMinutes: number;
  availability: { id: string; dayOfWeek: number; startTime: string; endTime: string }[];
}

export function useDoctors(filters: { specialty?: string; q?: string }) {
  return useQuery({
    queryKey: ["doctors", filters],
    queryFn: async (): Promise<DoctorListItem[]> => {
      const params = new URLSearchParams();
      if (filters.specialty) params.set("specialty", filters.specialty);
      if (filters.q) params.set("q", filters.q);
      const res = await fetch(`/api/doctors?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load doctors");
      const data = await res.json();
      return data.doctors;
    },
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: ["doctor", id],
    queryFn: async (): Promise<DoctorDetail> => {
      const res = await fetch(`/api/doctors/${id}`);
      if (!res.ok) throw new Error("Failed to load doctor");
      const data = await res.json();
      return data.doctor;
    },
    enabled: !!id,
  });
}

export function useDoctorAvailability(id: string, date: string | null) {
  return useQuery({
    queryKey: ["doctor-availability", id, date],
    queryFn: async (): Promise<string[]> => {
      const res = await fetch(`/api/doctors/${id}/availability?date=${date}`);
      if (!res.ok) throw new Error("Failed to load availability");
      const data = await res.json();
      return data.slots;
    },
    enabled: !!id && !!date,
  });
}
