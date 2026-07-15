"use client";

import { useQuery } from "@tanstack/react-query";

export interface DoctorProfileData {
  user: { id: string; name: string; email: string; phone: string | null };
  profile: {
    licenseNumber: string;
    bio: string | null;
    yearsExperience: number | null;
    consultationFee: string;
    durationMinutes: number;
    specialties: { specialty: { id: string; nameEs: string; nameEn: string } }[];
  } | null;
}

export function useMyDoctorProfile() {
  return useQuery({
    queryKey: ["doctor-profile"],
    queryFn: async (): Promise<DoctorProfileData> => {
      const res = await fetch("/api/doctor/profile");
      if (!res.ok) throw new Error("Failed to load profile");
      return res.json();
    },
  });
}
