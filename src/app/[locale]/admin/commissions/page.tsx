"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useCommissionSetting, useUpdateCommission } from "@/lib/queries/admin";
import { Percent } from "lucide-react";

export default function AdminCommissionsPage() {
  const t = useTranslations("admin.commissions");
  const { data: setting, isLoading } = useCommissionSetting();
  const updateMutation = useUpdateCommission();

  const [rate, setRate] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (setting) setRate(setting.percentage);
  }, [setting]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    await updateMutation.mutateAsync(Number(rate));
    setSaved(true);
  }

  if (isLoading) return <FullPageSpinner />;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
      <p className="mt-1 text-white/60">{t("subtitle")}</p>

      <Card className="mt-6">
        <CardContent>
          <div className="mb-4 flex items-center gap-2 text-sm text-white/60">
            <Percent className="h-4 w-4 text-brand-300" />
            {t("currentRate")}: <span className="font-semibold text-white">{setting?.percentage}%</span>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {saved && <Alert variant="success">{t("saved")}</Alert>}
            <div>
              <Label htmlFor="rate">{t("newRate")}</Label>
              <Input
                id="rate"
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
              />
            </div>
            <Button type="submit" isLoading={updateMutation.isPending}>
              {t("save")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
