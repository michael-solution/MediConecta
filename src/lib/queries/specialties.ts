"use client";

import { useQuery } from "@tanstack/react-query";

export interface Specialty {
  id: string;
  nameEs: string;
  nameEn: string;
  slug: string;
  icon: string | null;
}

async function fetchSpecialties(): Promise<Specialty[]> {
  const res = await fetch("/api/specialties");
  if (!res.ok) throw new Error("Failed to load specialties");
  const data = await res.json();
  return data.specialties;
}

export function useSpecialties() {
  return useQuery({
    queryKey: ["specialties"],
    queryFn: fetchSpecialties,
  });
}
