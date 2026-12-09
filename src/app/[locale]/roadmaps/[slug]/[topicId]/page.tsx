import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Clock } from "lucide-react";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/primitives";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { TopicDetailClient } from "@/components/roadmap/TopicDetailClient";
import { getRoadmaps, getTopicById } from "@/lib/content/loader";
import { SITE_CONFIG } from "@/lib/site";
import { routing, type AppLocale } from "@/i18n/routing";

export function generateStaticParams() {
  const roadmaps = getRoadmaps("pt");
  return routing.locales.flatMap((locale) =>
    roadmaps.flatMap((r) =>
      r.data.stages.flatMap((s) =>
        s.topics.map((tp) => ({
          locale,
          slug: r.data.slug,
          topicId: tp.id,
        }))
      )
    )
  );
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ locale: AppLocale; slug: string; topicId: string }>;
}) {
  const { locale, slug, topicId } = await params;
  setRequestLocale(locale);

  const found = getTopicById(locale, slug, topicId);
  if (!found) notFound();

  const t = await getTranslations("roadmaps");
  const common = await getTranslations("common");
  const { roadmap, stageTitle, topic } = found;

  return (
    <div className="space-y-6">
      <Link
        href={`/roadmaps/${slug}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("backToTrack")} ({roadmap.data.title})
      </Link>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber">{stageTitle}</Badge>
          <Badge variant="outline">
            <Clock className="h-3 w-3" />
            {topic.estimatedMinutes} {common("minutes")}
          </Badge>
          <a
            href={`${SITE_CONFIG.editContentBaseUrl}/${roadmap.sourceFile}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            {common("editOnGithub")}
          </a>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">{topic.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{topic.summary}</p>
      </div>

      <FallbackBanner show={roadmap.isFallback} />

      <TopicDetailClient topic={topic} roadmapSlug={slug} />
    </div>
  );
}
