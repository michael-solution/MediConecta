"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/lib/queries/me";
import { useQueryClient } from "@tanstack/react-query";

export default function PatientProfilePage() {
  const t = useTranslations("patientPortal.profile");
  const tCommon = useTranslations("common");
  const { data: user, isLoading } = useCurrentUser();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone ?? "");
    }
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSaved(false);

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });

    setIsSaving(false);

    if (!res.ok) {
      setError((await res.json()).error ?? "error");
      return;
    }

    setSaved(true);
    queryClient.invalidateQueries({ queryKey: ["me"] });
  }

  if (isLoading || !user) return <FullPageSpinner />;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-brand-950">{t("title")}</h1>

      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <Alert variant="error">{error}</Alert>}
            {saved && <Alert variant="success">{t("saved")}</Alert>}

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

            <Button type="submit" isLoading={isSaving}>
              {tCommon("save")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
