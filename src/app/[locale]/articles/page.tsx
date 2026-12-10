import { getTranslations, setRequestLocale } from "next-intl/server";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { ArticleCatalog } from "@/components/articles/ArticleCatalog";
import { getArticles, getRoadmaps } from "@/lib/content/loader";
import type { AppLocale } from "@/i18n/routing";

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("articles");
  const articles = getArticles(locale);
  const trackLabels = Object.fromEntries(
    getRoadmaps(locale).map((r) => [r.data.slug, r.data.title])
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("subtitle")}</p>
      </div>
      <FallbackBanner show={articles.isFallback} />
      <ArticleCatalog items={articles.data} trackLabels={trackLabels} />
    </div>
  );
}
