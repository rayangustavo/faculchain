import { getTranslations, setRequestLocale } from "next-intl/server";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { ResourceCatalog } from "@/components/resources/ResourceCatalog";
import { getPapers, getRoadmaps } from "@/lib/content/loader";
import type { AppLocale } from "@/i18n/routing";

export default async function PapersPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("resources");
  const papers = getPapers(locale);
  const trackLabels = Object.fromEntries(
    getRoadmaps(locale).map((r) => [r.data.slug, r.data.title])
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">
          {t("papersTitle")}
        </h1>
        <p className="max-w-2xl text-muted-foreground">{t("papersSubtitle")}</p>
      </div>
      <FallbackBanner show={papers.isFallback} />
      <ResourceCatalog
        kind="papers"
        items={papers.data}
        trackLabels={trackLabels}
      />
    </div>
  );
}
