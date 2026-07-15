"use client";

import { Suspense, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useDoctors } from "@/lib/queries/doctors";
import { useSpecialties } from "@/lib/queries/specialties";
import { formatCurrency, cn } from "@/lib/utils";
import { Search, GraduationCap } from "lucide-react";

const gridCols = {
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

export function DoctorSearchGrid({ columns = 3, centered = false }: { columns?: 3 | 4; centered?: boolean }) {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <DoctorSearchGridContent columns={columns} centered={centered} />
    </Suspense>
  );
}

function DoctorSearchGridContent({ columns, centered }: { columns: 3 | 4; centered: boolean }) {
  const t = useTranslations("doctorsDirectory");
  const locale = useLocale() as "es" | "en";
  const searchParams = useSearchParams();

  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState(searchParams.get("specialty") ?? "");

  const { data: specialties } = useSpecialties();
  const { data: doctors, isLoading } = useDoctors({ specialty: specialty || undefined, q: q || undefined });

  return (
    <div>
      <div className={cn("space-y-4", centered && "mx-auto max-w-3xl")}>
        <div className={cn("relative max-w-lg", centered && "mx-auto")}>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <Input
            placeholder={t("searchPlaceholder")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className={cn("flex flex-wrap gap-2", centered && "justify-center")}>
          <button
            onClick={() => setSpecialty("")}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              specialty === "" ? "border-amber-400 bg-amber-400 text-brand-950" : "border-white/15 bg-white/5 text-white/70 hover:border-white/30"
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
                  ? "border-amber-400 bg-amber-400 text-brand-950"
                  : "border-white/15 bg-white/5 text-white/70 hover:border-white/30"
              )}
            >
              {locale === "es" ? s.nameEs : s.nameEn}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <FullPageSpinner />
        ) : !doctors || doctors.length === 0 ? (
          <p className="py-10 text-center text-white/60">{t("noResults")}</p>
        ) : (
          <div className={cn("grid grid-cols-1 gap-5", gridCols[columns])}>
            {doctors.map((doctor) => (
              <Link key={doctor.userId} href={`/doctors/${doctor.userId}`}>
                <Card className="h-full p-5 transition-transform hover:-translate-y-1">
                  <div className="flex items-center gap-3">
                    <Avatar src={doctor.user.avatarUrl} name={doctor.user.name} size="md" />
                    <div>
                      <p className="font-semibold text-white">Dr. {doctor.user.name}</p>
                      {doctor.yearsExperience != null && (
                        <p className="flex items-center gap-1 text-xs text-white/50">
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

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-sm font-semibold text-white">
                      {formatCurrency(doctor.consultationFee, doctor.currency)}{" "}
                      <span className="font-normal text-white/40">{t("perConsultation")}</span>
                    </span>
                    <span className="text-xs font-medium text-amber-300">{t("viewProfile")} →</span>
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
