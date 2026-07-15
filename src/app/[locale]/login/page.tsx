"use client";

import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { FullPageSpinner } from "@/components/ui/spinner";
import { AuthShell, AuthHeader } from "@/components/layout/auth-shell";
import { createClient } from "@/lib/supabase/client";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { Stethoscope } from "lucide-react";

export default function LoginPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const t = useTranslations("auth.login");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    setIsSubmitting(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword(values);
    setIsSubmitting(false);

    if (error || !data.user) {
      setFormError(t("error"));
      return;
    }

    const role = data.user.user_metadata?.role as "PATIENT" | "DOCTOR" | "ADMIN" | undefined;
    const roleHome =
      role === "DOCTOR" ? "/doctor/dashboard" : role === "ADMIN" ? "/admin/dashboard" : "/patient/dashboard";
    const redirect = searchParams.get("redirect");

    router.push((redirect ?? roleHome) as never);
    router.refresh();
  }

  return (
    <AuthShell>
      <AuthHeader icon={<Stethoscope className="h-7 w-7 text-amber-400" />} title={t("title")} subtitle={t("subtitle")} />

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {formError && <Alert variant="error">{formError}</Alert>}

            <div>
              <Label htmlFor="email">{t("email")}</Label>
              <Input id="email" type="email" autoComplete="email" {...register("email")} />
              <FieldError>{errors.email?.message}</FieldError>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t("password")}</Label>
                <Link href="/forgot-password" className="text-xs font-medium text-brand-300 hover:text-brand-200">
                  {t("forgotPassword")}
                </Link>
              </div>
              <Input id="password" type="password" autoComplete="current-password" {...register("password")} />
              <FieldError>{errors.password?.message}</FieldError>
            </div>

            <Button type="submit" className="w-full" variant="accent" isLoading={isSubmitting}>
              {t("submit")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-white/50">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-medium text-brand-300 hover:text-brand-200">
          {t("createAccount")}
        </Link>
      </p>
    </AuthShell>
  );
}
