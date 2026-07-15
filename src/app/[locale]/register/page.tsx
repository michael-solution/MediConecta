"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea, FieldError } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { AuthShell, AuthHeader } from "@/components/layout/auth-shell";
import { useSpecialties } from "@/lib/queries/specialties";
import { registerSchema, type RegisterInput, type RegisterFormInput } from "@/lib/validations/auth";
import { cn } from "@/lib/utils";
import { Stethoscope, User, Briefcase, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const t = useTranslations("auth.register");
  const tCommon = useTranslations("common");
  const locale = useLocale() as "es" | "en";
  const { data: specialties, isLoading: loadingSpecialties } = useSpecialties();

  const [formError, setFormError] = useState<string | null>(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState<null | { needsApproval: boolean }>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<RegisterFormInput, unknown, RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "PATIENT", locale, specialtyIds: [] } as unknown as RegisterFormInput,
  });

  const role = watch("role");

  async function onSubmit(values: RegisterInput) {
    setFormError(null);

    if (values.password !== confirmPassword) {
      setFormError(t("passwordMismatch"));
      return;
    }

    setIsSubmitting(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    setIsSubmitting(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const message: string | undefined = body.error;
      setFormError(message && !message.endsWith("_failed") && !message.endsWith("_input") ? message : tCommon("somethingWentWrong"));
      return;
    }

    const data = await res.json();
    setSuccess({ needsApproval: data.needsApproval });
  }

  if (success) {
    return (
      <AuthShell>
        <div className="glass flex flex-col items-center rounded-2xl px-6 py-12 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-400" />
          <h1 className="mt-4 text-xl font-bold text-white">
            {success.needsApproval ? t("doctorSuccess") : t("success")}
          </h1>
          <Link href="/login" className="mt-6">
            <Button variant="accent">{t("signIn")}</Button>
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell maxWidth="2xl">
      <AuthHeader icon={<Stethoscope className="h-7 w-7 text-amber-400" />} title={t("title")} subtitle={t("subtitle")} />

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {formError && <Alert variant="error">{formError}</Alert>}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setValue("role", "PATIENT")}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border-2 p-4 text-left transition-colors",
                  role === "PATIENT" ? "border-brand-400 bg-brand-400/10" : "border-white/10 bg-white/5 hover:border-white/25"
                )}
              >
                <User className="h-5 w-5 text-brand-300" />
                <span className="text-sm font-semibold text-white">{t("rolePatient")}</span>
                <span className="text-xs text-white/50">{t("rolePatientDescription")}</span>
              </button>
              <button
                type="button"
                onClick={() => setValue("role", "DOCTOR")}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border-2 p-4 text-left transition-colors",
                  role === "DOCTOR" ? "border-brand-400 bg-brand-400/10" : "border-white/10 bg-white/5 hover:border-white/25"
                )}
              >
                <Briefcase className="h-5 w-5 text-brand-300" />
                <span className="text-sm font-semibold text-white">{t("roleDoctor")}</span>
                <span className="text-xs text-white/50">{t("roleDoctorDescription")}</span>
              </button>
            </div>

            <input type="hidden" {...register("role")} />
            <input type="hidden" value={locale} {...register("locale")} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">{t("name")}</Label>
                <Input id="name" {...register("name")} />
                <FieldError>{errors.name?.message}</FieldError>
              </div>
              <div>
                <Label htmlFor="phone">{t("phone")}</Label>
                <Input id="phone" type="tel" {...register("phone")} />
                <FieldError>{errors.phone?.message}</FieldError>
              </div>
            </div>

            <div>
              <Label htmlFor="email">{t("email")}</Label>
              <Input id="email" type="email" autoComplete="email" {...register("email")} />
              <FieldError>{errors.email?.message}</FieldError>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="password">{t("password")}</Label>
                <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
                <FieldError>{errors.password?.message}</FieldError>
              </div>
              <div>
                <Label htmlFor="confirmPassword">{t("confirmPassword")}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {role === "DOCTOR" && (
              <div className="space-y-4 rounded-xl border border-brand-400/20 bg-brand-400/5 p-4">
                <div>
                  <Label htmlFor="licenseNumber">{t("licenseNumber")}</Label>
                  <Input id="licenseNumber" {...register("licenseNumber")} />
                  <FieldError>
                    {role === "DOCTOR" ? (errors as Record<string, { message?: string }>).licenseNumber?.message : undefined}
                  </FieldError>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="yearsExperience">{t("yearsExperience")}</Label>
                    <Input id="yearsExperience" type="number" min={0} {...register("yearsExperience")} />
                  </div>
                  <div>
                    <Label htmlFor="consultationFee">{t("consultationFee")}</Label>
                    <Input id="consultationFee" type="number" min={0} step="0.01" {...register("consultationFee")} />
                    <FieldError>
                      {role === "DOCTOR" ? (errors as Record<string, { message?: string }>).consultationFee?.message : undefined}
                    </FieldError>
                  </div>
                </div>

                <div>
                  <Label htmlFor="bio">
                    {t("bio")} <span className="text-white/40">({tCommon("optional")})</span>
                  </Label>
                  <Textarea id="bio" {...register("bio")} />
                </div>

                <div>
                  <Label>{t("specialties")}</Label>
                  {loadingSpecialties ? (
                    <p className="text-sm text-white/40">…</p>
                  ) : (
                    <Controller
                      control={control}
                      name="specialtyIds"
                      render={({ field }) => (
                        <div className="flex flex-wrap gap-2">
                          {specialties?.map((s) => {
                            const checked = (field.value as string[] | undefined)?.includes(s.id);
                            const name = locale === "es" ? s.nameEs : s.nameEn;
                            return (
                              <button
                                type="button"
                                key={s.id}
                                onClick={() => {
                                  const current = (field.value as string[] | undefined) ?? [];
                                  field.onChange(
                                    checked ? current.filter((id) => id !== s.id) : [...current, s.id]
                                  );
                                }}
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
                      )}
                    />
                  )}
                  <FieldError>
                    {role === "DOCTOR" ? (errors as Record<string, { message?: string }>).specialtyIds?.message : undefined}
                  </FieldError>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" variant="accent" isLoading={isSubmitting}>
              {t("submit")}
            </Button>
            <p className="text-center text-xs text-white/40">{t("terms")}</p>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-white/50">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-medium text-brand-300 hover:text-brand-200">
          {t("signIn")}
        </Link>
      </p>
    </AuthShell>
  );
}
