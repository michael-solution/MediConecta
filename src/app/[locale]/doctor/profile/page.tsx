"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useMyDoctorProfile } from "@/lib/queries/doctor-profile";
import { useSpecialties } from "@/lib/queries/specialties";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export default function DoctorProfilePage() {
  const t = useTranslations("doctor.profile");
  const tRegister = useTranslations("auth.register");
  const tPatientProfile = useTranslations("patientPortal.profile");
  const tCommon = useTranslations("common");
  const locale = useLocale() as "es" | "en";
  const { data, isLoading } = useMyDoctorProfile();
  const { data: specialties } = useSpecialties();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    bio: "",
    yearsExperience: "",
    consultationFee: "",
    durationMinutes: "",
  });
  const [specialtyIds, setSpecialtyIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data?.user && data.profile) {
      setForm({
        name: data.user.name,
        phone: data.user.phone ?? "",
        bio: data.profile.bio ?? "",
        yearsExperience: data.profile.yearsExperience?.toString() ?? "",
        consultationFee: data.profile.consultationFee,
        durationMinutes: data.profile.durationMinutes.toString(),
      });
      setSpecialtyIds(data.profile.specialties.map((s) => s.specialty.id));
    }
  }, [data]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSaved(false);

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, specialtyIds }),
    });

    setIsSaving(false);

    if (!res.ok) {
      setError((await res.json()).error ?? "error");
      return;
    }

    setSaved(true);
    queryClient.invalidateQueries({ queryKey: ["doctor-profile"] });
    queryClient.invalidateQueries({ queryKey: ["me"] });
  }

  if (isLoading || !data?.profile) return <FullPageSpinner />;

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>

      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <Alert variant="error">{error}</Alert>}
            {saved && <Alert variant="success">{t("saved")}</Alert>}

            <div>
              <Label htmlFor="email">{tPatientProfile("email")}</Label>
              <Input id="email" value={data.user.email} disabled />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">{tPatientProfile("name")}</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="phone">{tPatientProfile("phone")}</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>

            <div>
              <Label htmlFor="licenseNumber">{t("licenseNumber")}</Label>
              <Input id="licenseNumber" value={data.profile.licenseNumber} disabled />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="yearsExperience">{tRegister("yearsExperience")}</Label>
                <Input
                  id="yearsExperience"
                  type="number"
                  min={0}
                  value={form.yearsExperience}
                  onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="consultationFee">{tRegister("consultationFee")}</Label>
                <Input
                  id="consultationFee"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.consultationFee}
                  onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="durationMinutes">{t("durationMinutes")}</Label>
                <Input
                  id="durationMinutes"
                  type="number"
                  min={10}
                  step="5"
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="bio">{tRegister("bio")}</Label>
              <Textarea id="bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>

            <div>
              <Label>{tRegister("specialties")}</Label>
              <div className="flex flex-wrap gap-2">
                {specialties?.map((s) => {
                  const checked = specialtyIds.includes(s.id);
                  const name = locale === "es" ? s.nameEs : s.nameEn;
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() =>
                        setSpecialtyIds((prev) =>
                          checked ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                        )
                      }
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                        checked
                          ? "border-amber-400 bg-amber-400 text-brand-950"
                          : "border-white/15 bg-white/5 text-white/70 hover:border-white/30"
                      )}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" isLoading={isSaving}>
              {tCommon("save")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
