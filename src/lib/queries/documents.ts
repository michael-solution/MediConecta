"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useUploadDocument(appointmentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("appointmentId", appointmentId);
      const res = await fetch("/api/documents", { method: "POST", body: formData });
      if (!res.ok) throw new Error((await res.json()).error ?? "Upload failed");
      return (await res.json()).document;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["appointment", appointmentId] }),
  });
}

export async function downloadDocument(documentId: string) {
  const res = await fetch(`/api/documents/${documentId}/download`);
  if (!res.ok) throw new Error("Download failed");
  const data = await res.json();
  window.open(data.url, "_blank");
}
