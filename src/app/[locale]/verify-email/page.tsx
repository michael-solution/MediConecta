"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { FullPageSpinner } from "@/components/ui/spinner";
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
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      {status === "verified" ? (
        <MailCheck className="h-12 w-12 text-emerald-500" />
      ) : (
        <MailWarning className="h-12 w-12 text-brand-400" />
      )}
      <h1 className="mt-4 text-xl font-bold text-brand-950">{t("title")}</h1>
      <p className="mt-2 text-sm text-slate-500">{t("description")}</p>
      <Link href="/login" className="mt-6">
        <Button>{tCommon("ok")}</Button>
      </Link>
    </div>
  );
}
