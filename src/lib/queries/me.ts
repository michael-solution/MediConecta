"use client";

import { useQuery } from "@tanstack/react-query";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: "PATIENT" | "DOCTOR" | "ADMIN";
  locale: string;
  phone: string | null;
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
