import { getTranslations, setRequestLocale } from "next-intl/server";
import { Clock, GitBranch, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, Card } from "@/components/ui/primitives";
import { RoadmapCardProgress } from "@/components/roadmap/RoadmapCardProgress";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { getRoadmaps } from "@/lib/content/loader";
import type { AppLocale } from "@/i18n/routing";

export default async function RoadmapsIndexPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("roadmaps");
  const common = await getTranslations("common");
  const roadmaps = getRoadmaps(locale);
  const anyFallback = roadmaps.some((r) => r.isFallback);
  const titleBySlug = Object.fromEntries(
    roadmaps.map((r) => [r.data.slug, r.data.title])
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("subtitle")}</p>
      </div>

      <FallbackBanner show={anyFallback} />

      <div className="grid gap-5 md:grid-cols-2">
        {roadmaps.map(({ data: roadmap }) => {
          const topicIds = roadmap.stages.flatMap((s) =>
            s.topics.map((tp) => tp.id)
          );
          return (
            <Link
              key={roadmap.slug}
              href={`/roadmaps/${roadmap.slug}`}
              className="group block"
            >
              <Card className="flex h-full flex-col justify-between p-6 transition group-hover:border-amber-500/60 group-hover:shadow-md">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="amber">0{roadmap.order}</Badge>
                    <Badge variant="outline">
                      {common(`difficulty.${roadmap.difficulty}`)}
                    </Badge>
                  </div>
                  <h2 className="text-xl font-bold group-hover:text-amber-600 dark:group-hover:text-amber-400">
                    {roadmap.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {roadmap.description}
                  </p>

                  {roadmap.prerequisites.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                      <span className="font-medium">{common("prerequisites")}:</span>
                      {roadmap.prerequisites.map((pre) => (
                        <Badge key={pre} variant="secondary">
                          {titleBySlug[pre] ?? pre}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 space-y-3 border-t border-border pt-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {roadmap.estimatedHours}
                      {common("hours")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitBranch className="h-3.5 w-3.5" />
                      {roadmap.stages.length} {common("stages")} ·{" "}
                      {topicIds.length} {common("topics")}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <RoadmapCardProgress topicIds={topicIds} />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
