"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { FullPageSpinner } from "@/components/ui/spinner";
import { useMyAvailability, useAddAvailability, useDeleteAvailability } from "@/lib/queries/doctor-portal";
import { Trash2, Plus, Clock } from "lucide-react";

const DAYS = [0, 1, 2, 3, 4, 5, 6];

export default function DoctorSchedulePage() {
  const t = useTranslations("doctor.schedule");
  const tCommon = useTranslations("common");
  const { data: availability, isLoading } = useMyAvailability();
  const addMutation = useAddAvailability();
  const deleteMutation = useDeleteAvailability();

  const [dayOfWeek, setDayOfWeek] = useState("1");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await addMutation.mutateAsync({ dayOfWeek: Number(dayOfWeek), startTime, endTime });
    } catch (err) {
      setError(err instanceof Error ? err.message : "error");
    }
  }

  const grouped = DAYS.map((day) => ({
    day,
    windows: (availability ?? []).filter((w) => w.dayOfWeek === day),
  }));

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-brand-950">{t("title")}</h1>
      <p className="mt-1 text-slate-500">{t("subtitle")}</p>

      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-4">
            {error && (
              <div className="sm:col-span-4">
                <Alert variant="error">{error}</Alert>
              </div>
            )}
            <div>
              <Label htmlFor="day">{t("day")}</Label>
              <Select id="day" value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)}>
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {t(`days.${d}` as never)}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="startTime">{t("startTime")}</Label>
              <Input id="startTime" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="endTime">{t("endTime")}</Label>
              <Input id="endTime" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
            <Button type="submit" isLoading={addMutation.isPending}>
              <Plus className="h-4 w-4" />
              {t("addWindow")}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <FullPageSpinner />
      ) : (
        <div className="mt-6 space-y-3">
          {grouped.map(({ day, windows }) => (
            <Card key={day} className="p-4">
              <p className="font-semibold text-brand-950">{t(`days.${day}` as never)}</p>
              {windows.length === 0 ? (
                <p className="mt-1 text-sm text-slate-400">{t("noWindows")}</p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {windows.map((w) => (
                    <span
                      key={w.id}
                      className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm text-brand-950"
                    >
                      <Clock className="h-3.5 w-3.5 text-brand-500" />
                      {w.startTime} – {w.endTime}
                      <button
                        onClick={() => deleteMutation.mutate(w.id)}
                        className="text-slate-400 hover:text-red-600"
                        aria-label={tCommon("remove")}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
