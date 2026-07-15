"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Alert } from "@/components/ui/alert";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useCurrentUser, useUploadAvatar, type CurrentUser } from "@/lib/queries/me";
import { useQueryClient } from "@tanstack/react-query";
import { Camera } from "lucide-react";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const BLOOD_TYPE_OPTIONS = BLOOD_TYPES.map((bt) => ({ value: bt, label: bt }));

export default function PatientProfilePage() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading || !user) return <FullPageSpinner />;

  return <ProfileForm key={user.id} user={user} />;
}

function ProfileForm({ user }: { user: CurrentUser }) {
  const t = useTranslations("patientPortal.profile");
  const tCommon = useTranslations("common");
  const uploadAvatar = useUploadAvatar();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialized directly from `user` (guaranteed loaded — see the guard above) so every
  // field, including the Radix Select, mounts with its real value from the start instead
  // of "" -> real-value one render later, which Select doesn't reliably pick up.
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : "");
  const [bloodType, setBloodType] = useState(user.bloodType ?? "");
  const [allergies, setAllergies] = useState(user.allergies ?? "");
  const [medicalHistory, setMedicalHistory] = useState(user.medicalHistory ?? "");
  const [emergencyContactName, setEmergencyContactName] = useState(user.emergencyContactName ?? "");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(user.emergencyContactPhone ?? "");

  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError(null);
    try {
      await uploadAvatar.mutateAsync(file);
    } catch {
      setAvatarError(t("photoUploadError"));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSaved(false);

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        dateOfBirth: dateOfBirth || null,
        bloodType: bloodType || null,
        allergies: allergies || null,
        medicalHistory: medicalHistory || null,
        emergencyContactName: emergencyContactName || null,
        emergencyContactPhone: emergencyContactPhone || null,
      }),
    });

    setIsSaving(false);

    if (!res.ok) {
      setError((await res.json()).error ?? "error");
      return;
    }

    setSaved(true);
    queryClient.invalidateQueries({ queryKey: ["me"] });
  }

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>

      <form onSubmit={handleSubmit}>
        {error && (
          <Alert variant="error" className="mt-4">
            {error}
          </Alert>
        )}
        {saved && (
          <Alert variant="success" className="mt-4">
            {t("saved")}
          </Alert>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("personalInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="group relative">
                  <Avatar src={user.avatarUrl} name={user.name} size="xl" />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label={t("changePhoto")}
                    className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-amber-400 to-amber-500 text-brand-950 shadow-lg transition-transform hover:scale-105"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </div>
                <div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    isLoading={uploadAvatar.isPending}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {t("uploadPhoto")}
                  </Button>
                  {avatarError && <p className="mt-1.5 text-xs text-red-400">{avatarError}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="email">{t("email")}</Label>
                <Input id="email" value={user.email} disabled />
              </div>
              <div>
                <Label htmlFor="name">{t("name")}</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="phone">{t("phone")}</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="dateOfBirth">{t("dateOfBirth")}</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("medicalInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="bloodType">{t("bloodType")}</Label>
                <Select
                  id="bloodType"
                  value={bloodType}
                  onValueChange={setBloodType}
                  options={BLOOD_TYPE_OPTIONS}
                  placeholder={t("bloodTypePlaceholder")}
                />
              </div>
              <div>
                <Label htmlFor="allergies">{t("allergies")}</Label>
                <Textarea
                  id="allergies"
                  placeholder={t("allergiesPlaceholder")}
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="min-h-[70px]"
                />
              </div>
              <div>
                <Label htmlFor="medicalHistory">{t("medicalHistory")}</Label>
                <Textarea
                  id="medicalHistory"
                  placeholder={t("medicalHistoryPlaceholder")}
                  value={medicalHistory}
                  onChange={(e) => setMedicalHistory(e.target.value)}
                  className="min-h-[110px]"
                />
              </div>
              <div>
                <Label className="mb-2 block">{t("emergencyContact")}</Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="emergencyContactName" className="text-xs font-normal text-white/50">
                      {t("emergencyContactName")}
                    </Label>
                    <Input
                      id="emergencyContactName"
                      value={emergencyContactName}
                      onChange={(e) => setEmergencyContactName(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="emergencyContactPhone" className="text-xs font-normal text-white/50">
                      {t("emergencyContactPhone")}
                    </Label>
                    <Input
                      id="emergencyContactPhone"
                      value={emergencyContactPhone}
                      onChange={(e) => setEmergencyContactPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6">
          <Button type="submit" isLoading={isSaving} variant="accent">
            {tCommon("save")}
          </Button>
        </div>
      </form>
    </div>
  );
}
