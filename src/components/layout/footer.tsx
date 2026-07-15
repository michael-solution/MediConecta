import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Stethoscope } from "lucide-react";

export function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="glass-strong mt-auto border-x-0 border-b-0 rounded-none">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2">
            <div className="flex items-center gap-2 text-lg font-bold text-white">
              <Stethoscope className="h-5 w-5 text-amber-400" />
              MediConecta
            </div>
            <p className="mt-3 max-w-xs text-sm text-white/50">{t("tagline")}</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">{t("product")}</h4>
            <ul className="mt-3 space-y-2 text-sm text-white/50">
              <li>
                <Link href="/doctors" className="hover:text-brand-300">
                  {t("findDoctors")}
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-brand-300">
                  {t("forDoctors")}
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-brand-300">
                  {t("howItWorks")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">{t("legal")}</h4>
            <ul className="mt-3 space-y-2 text-sm text-white/50">
              <li>
                <span className="cursor-default">{t("privacy")}</span>
              </li>
              <li>
                <span className="cursor-default">{t("terms")}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-sm text-white/40">
          © {year} MediConecta. {t("rights")}
        </div>
      </div>
    </footer>
  );
}
