import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Marquee } from "@/components/ui/marquee";
import { Reveal } from "@/components/ui/reveal";
import { getSpecialtyIcon } from "@/lib/specialty-icons";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import {
  CalendarCheck,
  Video,
  CreditCard,
  FileText,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  CheckCircle2,
  BellRing,
} from "lucide-react";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("landing");

  const [specialties, doctorCount, patientCount, showcaseDoctors] = await Promise.all([
    prisma.specialty.findMany({ take: 8, orderBy: { createdAt: "asc" } }),
    prisma.doctorProfile.count({ where: { status: "APPROVED" } }),
    prisma.user.count({ where: { role: "PATIENT" } }),
    prisma.doctorProfile.findMany({
      where: { status: "APPROVED" },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        specialties: { include: { specialty: true } },
      },
      take: 12,
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const features = [
    { key: "booking", Icon: CalendarCheck },
    { key: "video", Icon: Video },
    { key: "payments", Icon: CreditCard },
    { key: "records", Icon: FileText },
  ] as const;

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,102,242,0.35),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(245,158,11,0.18),transparent_40%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-brand-100">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              {t("hero.badge")}
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t("hero.title")}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-brand-100/90">{t("hero.subtitle")}</p>
            <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row">
              <Link href="/doctors">
                <Button size="lg" variant="accent" className="w-full sm:w-auto">
                  {t("hero.ctaPrimary")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  {t("hero.ctaSecondary")}
                </Button>
              </Link>
            </div>

            <dl className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
              <div>
                <dt className="text-sm text-brand-200">{t("hero.statsPatients")}</dt>
                <dd className="mt-1 text-3xl font-bold text-white">{patientCount}+</dd>
              </div>
              <div>
                <dt className="text-sm text-brand-200">{t("hero.statsDoctors")}</dt>
                <dd className="mt-1 text-3xl font-bold text-white">{doctorCount}+</dd>
              </div>
              <div>
                <dt className="text-sm text-brand-200">{t("hero.statsSpecialties")}</dt>
                <dd className="mt-1 text-3xl font-bold text-white">{specialties.length}+</dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="glass-strong animate-float-slow relative aspect-[4/5] w-full overflow-hidden rounded-3xl p-2 sm:aspect-[5/4]">
              <div className="relative h-full w-full overflow-hidden rounded-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1758691462743-f9fc9e430d39?auto=format&fit=crop&w=900&q=80"
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="glass absolute -left-4 bottom-8 hidden items-center gap-2 rounded-2xl px-4 py-3 sm:flex">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <span className="text-sm font-medium text-white">{t("hero.floatConfirmed")}</span>
            </div>
            <div className="glass absolute -right-4 top-8 hidden items-center gap-2 rounded-2xl px-4 py-3 sm:flex">
              <BellRing className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-medium text-white">{t("hero.floatReminder")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Doctor carousel */}
      {showcaseDoctors.length > 0 && (
        <section className="py-20">
          <Reveal>
            <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold tracking-tight text-white">{t("doctorsCarousel.title")}</h2>
              <p className="mt-4 text-white/60">{t("doctorsCarousel.subtitle")}</p>
            </div>
          </Reveal>

          <Marquee className="mt-12">
            {showcaseDoctors.map((doctor) => (
              <Link
                key={doctor.userId}
                href={`/doctors/${doctor.userId}`}
                className="glass block w-64 shrink-0 rounded-2xl p-5 transition-transform hover:-translate-y-1"
              >
                <Avatar src={doctor.user.avatarUrl} name={doctor.user.name} size="lg" />
                <p className="mt-4 font-semibold text-white">Dr. {doctor.user.name}</p>
                {doctor.yearsExperience != null && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-white/50">
                    <GraduationCap className="h-3.5 w-3.5" />
                    {doctor.yearsExperience}+ yrs
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {doctor.specialties.slice(0, 2).map(({ specialty: s }) => (
                    <Badge key={s.id} variant="brand">
                      {locale === "es" ? s.nameEs : s.nameEn}
                    </Badge>
                  ))}
                </div>
                <p className="mt-4 text-sm font-semibold text-amber-300">
                  {formatCurrency(doctor.consultationFee.toString(), doctor.currency)}
                </p>
              </Link>
            ))}
          </Marquee>
        </section>
      )}

      {/* Features */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white">{t("features.title")}</h2>
            <p className="mt-4 text-white/60">{t("features.subtitle")}</p>
          </div>
        </Reveal>
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ key, Icon }, i) => (
            <Reveal key={key} from={i % 2 === 0 ? "left" : "right"} delay={i * 100}>
              <div className="glass h-full rounded-2xl p-6 transition-transform hover:-translate-y-1">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">{t(`features.${key}.title`)}</h3>
                <p className="mt-2 text-sm text-white/60">{t(`features.${key}.description`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works steps */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white">{t("howItWorks.title")}</h2>
            </div>
          </Reveal>
          <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-3">
            {(["step1", "step2", "step3"] as const).map((step, i) => (
              <Reveal key={step} from={i % 2 === 0 ? "left" : "right"} delay={i * 150} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-amber-400 to-amber-500 text-lg font-bold text-brand-950">
                  {i + 1}
                </div>
                <h3 className="mt-5 text-base font-semibold text-white">{t(`howItWorks.${step}Title`)}</h3>
                <p className="mt-2 text-sm text-white/60">{t(`howItWorks.${step}Description`)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Specialties */}
      {specialties.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white">{t("specialties.title")}</h2>
              <p className="mt-4 text-white/60">{t("specialties.subtitle")}</p>
            </div>
          </Reveal>
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {specialties.map((s, i) => {
              const Icon = getSpecialtyIcon(s.icon);
              const name = locale === "es" ? s.nameEs : s.nameEn;
              const accents = ["from-brand-400 to-brand-600", "from-amber-400 to-amber-500", "from-red-400 to-red-500"];
              return (
                <Reveal key={s.id} from={i % 2 === 0 ? "left" : "right"} delay={(i % 4) * 80}>
                  <Link
                    href={{ pathname: "/doctors", query: { specialty: s.slug } }}
                    className="glass flex h-full flex-col items-center gap-3 rounded-2xl p-6 text-center transition-transform hover:-translate-y-1"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${accents[i % accents.length]}`}
                    >
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-sm font-medium text-white">{name}</span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* For doctors */}
      <section className="relative overflow-hidden">
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-strong flex flex-col items-center justify-between gap-8 overflow-hidden rounded-3xl p-8 text-center sm:flex-row sm:p-10 sm:text-left">
              <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1758691463393-a2aa9900af8a?auto=format&fit=crop&w=400&q=80"
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-white">{t("forDoctors.title")}</h2>
                <p className="mt-2 max-w-xl text-brand-100/90">{t("forDoctors.subtitle")}</p>
              </div>
              <Link href="/register">
                <Button size="lg" variant="accent">
                  {t("forDoctors.cta")}
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <Reveal>
          <div className="glass rounded-3xl p-10">
            <h2 className="text-3xl font-bold tracking-tight text-white">{t("cta.title")}</h2>
            <p className="mt-4 text-white/60">{t("cta.subtitle")}</p>
            <div className="mt-8">
              <Link href="/register">
                <Button size="lg" variant="accent">
                  {t("cta.button")}
                </Button>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
