"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { AuthShell } from "@/components/layout/auth-shell";
import { createClient } from "@/lib/supabase/client";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { KeyRound, CheckCircle2 } from "lucide-react";
import { z } from "zod";

type FormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const t = useTranslations("auth.forgotPassword");
  const locale = useLocale();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(forgotPasswordSchema) });

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    setFormError(null);
    const supabase = createClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;

    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${appUrl}/${locale}/reset-password`,
    });

    setIsSubmitting(false);
    if (error) {
      setFormError(error.message);
      return;
    }
    setSuccess(true);
  }

  if (success) {
    return (
      <AuthShell>
        <div className="glass flex flex-col items-center rounded-2xl px-6 py-12 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-400" />
          <p className="mt-4 text-white">{t("success")}</p>
          <Link href="/login" className="mt-6 text-sm font-medium text-brand-300 hover:text-brand-200">
            {t("backToLogin")}
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="mb-8 text-center">
        <div className="glass mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
          <KeyRound className="h-7 w-7 text-amber-400" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-white">{t("title")}</h1>
        <p className="mt-1 text-sm text-white/60">{t("subtitle")}</p>
      </div>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {formError && <Alert variant="error">{formError}</Alert>}
            <div>
              <Label htmlFor="email">{t("email")}</Label>
              <Input id="email" type="email" autoComplete="email" {...register("email")} />
              <FieldError>{errors.email?.message}</FieldError>
            </div>
            <Button type="submit" className="w-full" variant="accent" isLoading={isSubmitting}>
              {t("submit")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Link href="/login" className="mt-6 block text-center text-sm font-medium text-brand-300 hover:text-brand-200">
        {t("backToLogin")}
      </Link>
    </AuthShell>
  );
}
