"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { FullPageSpinner } from "@/components/ui/spinner";
import { AuthShell } from "@/components/layout/auth-shell";
import { createClient } from "@/lib/supabase/client";
import { MailCheck, MailWarning } from "lucide-react";

export default function VerifyEmailPage() {
  const t = useTranslations("auth.verifyEmail");
  const tCommon = useTranslations("common");
  const [status, setStatus] = useState<"checking" | "verified" | "pending">("checking");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setStatus(data.session?.user?.email_confirmed_at ? "verified" : "pending");
    });
  }, []);

  if (status === "checking") return <FullPageSpinner />;

  return (
    <AuthShell>
      <div className="glass flex flex-col items-center rounded-2xl px-6 py-12 text-center">
        {status === "verified" ? (
          <MailCheck className="h-12 w-12 text-emerald-400" />
        ) : (
          <MailWarning className="h-12 w-12 text-amber-400" />
        )}
        <h1 className="mt-4 text-xl font-bold text-white">{t("title")}</h1>
        <p className="mt-2 text-sm text-white/60">{t("description")}</p>
        <Link href="/login" className="mt-6">
          <Button variant="accent">{tCommon("ok")}</Button>
        </Link>
      </div>
    </AuthShell>
  );
}
