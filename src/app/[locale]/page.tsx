import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { getSpecialtyIcon } from "@/lib/specialty-icons";
import { prisma } from "@/lib/prisma";
import {
  CalendarCheck,
  Video,
  CreditCard,
  FileText,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("landing");

  const [specialties, doctorCount, patientCount] = await Promise.all([
    prisma.specialty.findMany({ take: 8, orderBy: { createdAt: "asc" } }),
    prisma.doctorProfile.count({ where: { status: "APPROVED" } }),
    prisma.user.count({ where: { role: "PATIENT" } }),
  ]);

  const features = [
    { key: "booking", Icon: CalendarCheck },
    { key: "video", Icon: Video },
    { key: "payments", Icon: CreditCard },
    { key: "records", Icon: FileText },
  ] as const;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,102,242,0.35),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(56,102,242,0.25),transparent_40%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-brand-100 ring-1 ring-inset ring-white/20">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t("hero.badge")}
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t("hero.title")}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-brand-100/90">
              {t("hero.subtitle")}
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/doctors">
                <Button size="lg" className="w-full sm:w-auto">
                  {t("hero.ctaPrimary")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 sm:w-auto">
                  {t("hero.ctaSecondary")}
                </Button>
              </Link>
            </div>
          </div>

          <dl className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/10 pt-10 text-center">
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
      </section>

      {/* Features */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-brand-950">{t("features.title")}</h2>
          <p className="mt-4 text-slate-600">{t("features.subtitle")}</p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ key, Icon }) => (
            <div key={key} className="rounded-2xl border border-slate-200 p-6 transition-shadow hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50">
                <Icon className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-brand-950">
                {t(`features.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{t(`features.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works steps */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-brand-950">{t("howItWorks.title")}</h2>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-3">
            {(["step1", "step2", "step3"] as const).map((step, i) => (
              <div key={step} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white">
                  {i + 1}
                </div>
                <h3 className="mt-5 text-base font-semibold text-brand-950">{t(`howItWorks.${step}Title`)}</h3>
                <p className="mt-2 text-sm text-slate-600">{t(`howItWorks.${step}Description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialties */}
      {specialties.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-brand-950">{t("specialties.title")}</h2>
            <p className="mt-4 text-slate-600">{t("specialties.subtitle")}</p>
          </div>
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {specialties.map((s) => {
              const Icon = getSpecialtyIcon(s.icon);
              const name = locale === "es" ? s.nameEs : s.nameEn;
              return (
                <Link
                  key={s.id}
                  href={{ pathname: "/doctors", query: { specialty: s.slug } }}
                  className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 p-6 text-center transition-colors hover:border-brand-300 hover:bg-brand-50"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50">
                    <Icon className="h-6 w-6 text-brand-600" />
                  </div>
                  <span className="text-sm font-medium text-brand-950">{name}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* For doctors */}
      <section className="bg-brand-900">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="text-2xl font-bold text-white">{t("forDoctors.title")}</h2>
              <p className="mt-2 max-w-xl text-brand-100/90">{t("forDoctors.subtitle")}</p>
            </div>
            <Link href="/register">
              <Button size="lg" variant="secondary" className="bg-white text-brand-900 hover:bg-brand-50">
                {t("forDoctors.cta")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-brand-950">{t("cta.title")}</h2>
        <p className="mt-4 text-slate-600">{t("cta.subtitle")}</p>
        <div className="mt-8">
          <Link href="/register">
            <Button size="lg">{t("cta.button")}</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
