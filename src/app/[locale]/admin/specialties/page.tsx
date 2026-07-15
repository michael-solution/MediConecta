"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useSpecialties } from "@/lib/queries/specialties";
import { useAdminSpecialtiesMutations } from "@/lib/queries/admin";
import { Trash2, Plus, Tag } from "lucide-react";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminSpecialtiesPage() {
  const t = useTranslations("admin.specialties");
  const locale = useLocale() as "es" | "en";
  const { data: specialties, isLoading } = useSpecialties();
  const { create, remove } = useAdminSpecialtiesMutations();

  const [nameEs, setNameEs] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await create.mutateAsync({ nameEs, nameEn, slug: slugify(nameEn || nameEs) });
      setNameEs("");
      setNameEn("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "error");
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-brand-950">{t("title")}</h1>

      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3">
            {error && (
              <div className="sm:col-span-3">
                <Alert variant="error">{error}</Alert>
              </div>
            )}
            <div>
              <Label htmlFor="nameEs">{t("nameEs")}</Label>
              <Input id="nameEs" value={nameEs} onChange={(e) => setNameEs(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="nameEn">{t("nameEn")}</Label>
              <Input id="nameEn" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required />
            </div>
            <Button type="submit" isLoading={create.isPending}>
              <Plus className="h-4 w-4" />
              {t("addNew")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-6">
        {isLoading ? (
          <FullPageSpinner />
        ) : !specialties || specialties.length === 0 ? (
          <p className="py-10 text-center text-slate-500">{t("empty")}</p>
        ) : (
          <div className="space-y-2">
            {specialties.map((s) => (
              <Card key={s.id} className="flex items-center justify-between p-3">
                <div className="flex items-center gap-2 text-sm text-brand-950">
                  <Tag className="h-4 w-4 text-brand-500" />
                  {locale === "es" ? s.nameEs : s.nameEn}
                  <span className="text-xs text-slate-400">({s.slug})</span>
                </div>
                <button
                  onClick={() => remove.mutate(s.id)}
                  className="text-slate-400 hover:text-red-600"
                  aria-label={t("delete")}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
