import { useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

export function FallbackBanner({ show }: { show: boolean }) {
  const t = useTranslations("common");
  if (!show) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
      <div className="flex items-center gap-2">
        <Languages className="h-4 w-4 shrink-0" />
        <span>{t("fallbackBanner")}</span>
      </div>
      <a
        href={SITE_CONFIG.translationIssueUrl}
        target="_blank"
        rel="noreferrer"
        className="shrink-0 rounded-md bg-amber-500 px-3 py-1 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400"
      >
        {t("helpTranslate")}
      </a>
    </div>
  );
}
