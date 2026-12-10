import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Sparkles,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { ArticleActions } from "@/components/articles/ArticleActions";
import { Badge, Card } from "@/components/ui/primitives";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import {
  getArticleById,
  getArticles,
  getRoadmaps,
} from "@/lib/content/loader";
import { SITE_CONFIG } from "@/lib/site";
import { routing, type AppLocale } from "@/i18n/routing";

export function generateStaticParams() {
  const articles = getArticles("pt").data;
  return routing.locales.flatMap((locale) =>
    articles.map((article) => ({ locale, id: article.id }))
  );
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: AppLocale; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const result = getArticleById(locale, id);
  if (!result) notFound();

  const { data: article, isFallback, sourceFile } = result;
  const t = await getTranslations("articles");
  const common = await getTranslations("common");

  const roadmaps = getRoadmaps(locale);
  const trackRoadmap = roadmaps.find((r) => r.data.slug === article.track);
  const topicLookup = new Map<
    string,
    { roadmapSlug: string; roadmapTitle: string; title: string }
  >();
  for (const { data: rm } of roadmaps) {
    for (const stage of rm.stages) {
      for (const topic of stage.topics) {
        topicLookup.set(topic.id, {
          roadmapSlug: rm.slug,
          roadmapTitle: rm.title,
          title: topic.title,
        });
      }
    }
  }

  const relatedTopics = article.relatedTopicIds
    .map((topicId) => {
      const info = topicLookup.get(topicId);
      return info ? { id: topicId, ...info } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link
        href="/articles"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("backToArticles")}
      </Link>

      <FallbackBanner show={isFallback} />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {article.classic && (
            <Badge variant="amber">
              <Sparkles className="h-3 w-3" />
              {t("classicBadge")}
            </Badge>
          )}
          <Badge variant="secondary">
            {t(`categories.${article.category}`)}
          </Badge>
          {trackRoadmap && (
            <Link href={`/roadmaps/${trackRoadmap.data.slug}`}>
              <Badge variant="outline">{trackRoadmap.data.title}</Badge>
            </Link>
          )}
          <Badge variant="outline">
            {common(`difficulty.${article.difficulty}`)}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {t("readingTime", { minutes: article.readingMinutes })}
          </span>
          <span className="font-mono text-xs uppercase text-muted-foreground">
            {article.language}
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {article.title}
        </h1>

        <div className="text-sm font-medium text-muted-foreground">
          {article.authors} · {article.source} · {article.year}
        </div>

        <p className="text-base leading-relaxed text-muted-foreground">
          {article.summary}
        </p>

        <div className="pt-2">
          <ArticleActions articleId={article.id} url={article.url} />
        </div>
      </div>

      <Card className="space-y-3 p-6">
        <div className="flex items-center gap-2 text-sm font-bold">
          <BookOpen className="h-4 w-4 text-amber-500" />
          <h2>{t("whyReadTitle")}</h2>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {article.whyRead}
        </p>
      </Card>

      <Card className="space-y-4 p-6">
        <h2 className="text-base font-bold">{t("keyTakeawaysTitle")}</h2>
        <ul className="space-y-2.5 text-sm text-muted-foreground">
          {article.keyTakeaways.map((takeaway) => (
            <li key={takeaway} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <span className="leading-relaxed">{takeaway}</span>
            </li>
          ))}
        </ul>
      </Card>

      {relatedTopics.length > 0 && (
        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-bold">{t("relatedTopicsTitle")}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedTopics.map((topic) => (
              <Link
                key={topic.id}
                href={`/roadmaps/${topic.roadmapSlug}/${topic.id}`}
                className="rounded-lg border border-border bg-background p-3.5 transition hover:border-amber-500/50 hover:bg-muted/40"
              >
                <div className="text-xs text-muted-foreground">
                  {topic.roadmapTitle}
                </div>
                <div className="mt-0.5 text-sm font-semibold">{topic.title}</div>
              </Link>
            ))}
          </div>
        </Card>
      )}

      <div className="flex justify-end">
        <a
          href={`${SITE_CONFIG.editContentBaseUrl}/${sourceFile}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
        >
          <GitHubIcon className="h-3.5 w-3.5" />
          {common("editOnGithub")}
        </a>
      </div>
    </div>
  );
}
