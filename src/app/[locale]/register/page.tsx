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
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-500" />
        <h1 className="mt-4 text-xl font-bold text-brand-950">
          {success.needsApproval ? t("doctorSuccess") : t("success")}
        </h1>
        <Link href="/login" className="mt-6">
          <Button>{t("signIn")}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="mb-8 text-center">
        <Stethoscope className="mx-auto h-9 w-9 text-brand-600" />
        <h1 className="mt-4 text-2xl font-bold text-brand-950">{t("title")}</h1>
        <p className="mt-1 text-sm text-slate-500">{t("subtitle")}</p>
      </div>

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
                  role === "PATIENT" ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
                )}
              >
                <User className="h-5 w-5 text-brand-600" />
                <span className="text-sm font-semibold text-brand-950">{t("rolePatient")}</span>
                <span className="text-xs text-slate-500">{t("rolePatientDescription")}</span>
              </button>
              <button
                type="button"
                onClick={() => setValue("role", "DOCTOR")}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border-2 p-4 text-left transition-colors",
                  role === "DOCTOR" ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
                )}
              >
                <Briefcase className="h-5 w-5 text-brand-600" />
                <span className="text-sm font-semibold text-brand-950">{t("roleDoctor")}</span>
                <span className="text-xs text-slate-500">{t("roleDoctorDescription")}</span>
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
              <div className="space-y-4 rounded-xl border border-brand-100 bg-brand-50/50 p-4">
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
                    {t("bio")} <span className="text-slate-400">({tCommon("optional")})</span>
                  </Label>
                  <Textarea id="bio" {...register("bio")} />
                </div>

                <div>
                  <Label>{t("specialties")}</Label>
                  {loadingSpecialties ? (
                    <p className="text-sm text-slate-400">…</p>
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
                                    ? "border-brand-600 bg-brand-600 text-white"
                                    : "border-slate-300 text-slate-600 hover:border-brand-300"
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

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              {t("submit")}
            </Button>
            <p className="text-center text-xs text-slate-400">{t("terms")}</p>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-slate-500">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
          {t("signIn")}
        </Link>
      </p>
    </div>
  );
}
