"use client";

import { use, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { FullPageSpinner, Spinner } from "@/components/ui/spinner";
import { useDoctor, useDoctorAvailability } from "@/lib/queries/doctors";
import { useCreateAppointment } from "@/lib/queries/appointments";
import { useCurrentUser } from "@/lib/queries/me";
import { formatCurrency, cn } from "@/lib/utils";
import { User, GraduationCap, Calendar as CalendarIcon, Clock } from "lucide-react";

// The platform targets Honduras only — the day picker must reflect Honduras' calendar day,
// not the patient's browser timezone, or its date tabs can silently drift to the wrong
// weekday relative to the doctor's (Honduras-time) availability schedule.
const HONDURAS_TZ = "America/Tegucigalpa";

function hondurasDateStr(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: HONDURAS_TZ }).format(date);
}

function nextDays(count: number) {
  const days: { dateStr: string; date: Date }[] = [];
  const [y, m, d] = hondurasDateStr(new Date()).split("-").map(Number);
  for (let i = 0; i < count; i++) {
    // Noon UTC keeps us safely inside the target Honduras calendar day (UTC-6, no DST).
    const date = new Date(Date.UTC(y, m - 1, d + i, 12, 0, 0));
    days.push({ dateStr: hondurasDateStr(date), date });
  }
  return days;
}

export default function DoctorProfilePage({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id } = use(params);
  const t = useTranslations("doctorProfile");
  const tDir = useTranslations("doctorsDirectory");
  const tCommon = useTranslations("common");
  const locale = useLocale() as "es" | "en";

  const { data: doctor, isLoading } = useDoctor(id);
  const { data: currentUser } = useCurrentUser();

  const days = nextDays(14);
  const [selectedDate, setSelectedDate] = useState(days[0].dateStr);
  const [reason, setReason] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingNotice, setBookingNotice] = useState<string | null>(null);

  const { data: slots, isLoading: loadingSlots } = useDoctorAvailability(id, selectedDate);
  const createAppointment = useCreateAppointment();

  async function handleBook() {
    if (!selectedSlot) return;
    setBookingError(null);
    setBookingNotice(null);

    try {
      const appointment = await createAppointment.mutateAsync({
        doctorId: id,
        scheduledAt: selectedSlot,
        reasonForVisit: reason || undefined,
      });

      setBookingNotice(t("requestSent"));
      setTimeout(() => {
        window.location.href = `/${locale}/patient/appointments/${appointment.id}`;
      }, 1800);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : "error");
    }
  }

  if (isLoading) return <FullPageSpinner />;
  if (!doctor) return <p className="py-20 text-center text-slate-500">{tCommon("notFound")}</p>;

  const isPatient = currentUser?.role === "PATIENT";
  const isBooking = createAppointment.isPending;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-brand-950">Dr. {doctor.user.name}</h1>
              {doctor.yearsExperience != null && (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                  <GraduationCap className="h-4 w-4" />
                  {tDir("yearsExperience", { years: doctor.yearsExperience })}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {doctor.specialties.map(({ specialty: s }) => (
                  <Badge key={s.id} variant="brand">
                    {locale === "es" ? s.nameEs : s.nameEn}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {doctor.bio && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">{t("about")}</h2>
              <p className="mt-2 whitespace-pre-line text-slate-700">{doctor.bio}</p>
            </div>
          )}
        </div>

        <div>
          <Card className="sticky top-24">
            <CardContent className="space-y-5">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-brand-950">
                  {formatCurrency(doctor.consultationFee, doctor.currency)}
                </span>
                <span className="text-xs text-slate-400">{tDir("perConsultation")}</span>
              </div>

              {!currentUser ? (
                <Link href="/login">
                  <Button className="w-full">{t("loginToBook")}</Button>
                </Link>
              ) : !isPatient ? (
                <Alert variant="info">{t("loginToBook")}</Alert>
              ) : (
                <>
                  <div>
                    <Label className="mb-2 flex items-center gap-1.5">
                      <CalendarIcon className="h-3.5 w-3.5" />
                      {t("selectDate")}
                    </Label>
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {days.map(({ dateStr, date }) => {
                        const active = dateStr === selectedDate;
                        return (
                          <button
                            key={dateStr}
                            onClick={() => {
                              setSelectedDate(dateStr);
                              setSelectedSlot(null);
                            }}
                            className={cn(
                              "flex min-w-[3.25rem] flex-col items-center rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                              active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 text-slate-600 hover:border-brand-300"
                            )}
                          >
                            <span className="uppercase">
                              {date.toLocaleDateString(locale, { weekday: "short", timeZone: HONDURAS_TZ })}
                            </span>
                            <span className="text-sm">
                              {date.toLocaleDateString(locale, { day: "numeric", timeZone: HONDURAS_TZ })}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <Label className="mb-2 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {t("selectTime")}
                    </Label>
                    {loadingSlots ? (
                      <Spinner />
                    ) : !slots || slots.length === 0 ? (
                      <p className="text-sm text-slate-400">{t("noSlotsAvailable")}</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-1.5">
                        {slots.map((slot) => {
                          const active = slot === selectedSlot;
                          return (
                            <button
                              key={slot}
                              onClick={() => setSelectedSlot(slot)}
                              className={cn(
                                "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                                active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 text-slate-600 hover:border-brand-300"
                              )}
                            >
                              {new Date(slot).toLocaleTimeString(locale, {
                                hour: "numeric",
                                minute: "2-digit",
                                timeZone: "America/Tegucigalpa",
                              })}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="reason">{t("reasonForVisit")}</Label>
                    <Textarea
                      id="reason"
                      placeholder={t("reasonPlaceholder")}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                  </div>

                  {bookingError && <Alert variant="error">{bookingError}</Alert>}
                  {bookingNotice && <Alert variant="success">{bookingNotice}</Alert>}

                  <Button
                    className="w-full"
                    disabled={!selectedSlot}
                    isLoading={isBooking}
                    onClick={handleBook}
                  >
                    {t("requestAppointment")}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
