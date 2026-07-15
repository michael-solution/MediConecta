"use client";

import { useTranslations } from "next-intl";
import { DoctorSearchGrid } from "@/components/doctors/doctor-search-grid";

export default function PatientFindDoctorsPage() {
  const t = useTranslations("doctorsDirectory");

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
      <p className="mt-1 text-white/60">{t("subtitle")}</p>

      <div className="mt-6">
        <DoctorSearchGrid columns={4} />
      </div>
    </div>
  );
}
