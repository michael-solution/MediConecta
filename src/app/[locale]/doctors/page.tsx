"use client";

import { useTranslations } from "next-intl";
import { DoctorSearchGrid } from "@/components/doctors/doctor-search-grid";

export default function DoctorsDirectoryPage() {
  const t = useTranslations("doctorsDirectory");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white">{t("title")}</h1>
        <p className="mt-2 text-white/60">{t("subtitle")}</p>
      </div>

      <div className="mt-8">
        <DoctorSearchGrid columns={3} centered />
      </div>
    </div>
  );
}
