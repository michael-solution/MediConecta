import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Stethoscope } from "lucide-react";

export function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2">
            <div className="flex items-center gap-2 text-lg font-bold text-brand-950">
              <Stethoscope className="h-5 w-5 text-brand-600" />
              MediConecta
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate-500">{t("tagline")}</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-brand-950">{t("product")}</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link href="/doctors" className="hover:text-brand-600">
                  {t("findDoctors")}
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-brand-600">
                  {t("forDoctors")}
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-brand-600">
                  {t("howItWorks")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-brand-950">{t("legal")}</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <span className="cursor-default">{t("privacy")}</span>
              </li>
              <li>
                <span className="cursor-default">{t("terms")}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-100 pt-6 text-sm text-slate-400">
          © {year} MediConecta. {t("rights")}
        </div>
      </div>
    </footer>
  );
}
