"use client";

import { Suspense, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useDoctors } from "@/lib/queries/doctors";
import { useSpecialties } from "@/lib/queries/specialties";
import { formatCurrency, cn } from "@/lib/utils";
import { Search, GraduationCap, User } from "lucide-react";

export default function DoctorsDirectoryPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <DoctorsDirectoryContent />
    </Suspense>
  );
}

function DoctorsDirectoryContent() {
  const t = useTranslations("doctorsDirectory");
  const locale = useLocale() as "es" | "en";
  const searchParams = useSearchParams();

  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState(searchParams.get("specialty") ?? "");

  const { data: specialties } = useSpecialties();
  const { data: doctors, isLoading } = useDoctors({ specialty: specialty || undefined, q: q || undefined });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-brand-950">{t("title")}</h1>
        <p className="mt-2 text-slate-500">{t("subtitle")}</p>
      </div>

      <div className="mx-auto mt-8 max-w-3xl space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder={t("searchPlaceholder")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={() => setSpecialty("")}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              specialty === "" ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 text-slate-600 hover:border-brand-300"
            )}
          >
            {t("allSpecialties")}
          </button>
          {specialties?.map((s) => (
            <button
              key={s.id}
              onClick={() => setSpecialty(s.slug)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                specialty === s.slug
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-300 text-slate-600 hover:border-brand-300"
              )}
            >
              {locale === "es" ? s.nameEs : s.nameEn}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10">
        {isLoading ? (
          <FullPageSpinner />
        ) : !doctors || doctors.length === 0 ? (
          <p className="text-center text-slate-500">{t("noResults")}</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <Link key={doctor.userId} href={`/doctors/${doctor.userId}`}>
                <Card className="h-full p-5 transition-shadow hover:shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold text-brand-950">Dr. {doctor.user.name}</p>
                      {doctor.yearsExperience != null && (
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <GraduationCap className="h-3.5 w-3.5" />
                          {t("yearsExperience", { years: doctor.yearsExperience })}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {doctor.specialties.map(({ specialty: s }) => (
                      <Badge key={s.id} variant="brand">
                        {locale === "es" ? s.nameEs : s.nameEn}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-sm font-semibold text-brand-950">
                      {formatCurrency(doctor.consultationFee, doctor.currency)}{" "}
                      <span className="font-normal text-slate-400">{t("perConsultation")}</span>
                    </span>
                    <span className="text-xs font-medium text-brand-600">{t("viewProfile")} →</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
