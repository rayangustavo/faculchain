import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Clock } from "lucide-react";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/primitives";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { RoadmapTrack } from "@/components/roadmap/RoadmapTrack";
import { getRoadmapBySlug, getRoadmaps } from "@/lib/content/loader";
import { SITE_CONFIG } from "@/lib/site";
import { routing, type AppLocale } from "@/i18n/routing";

export function generateStaticParams() {
  const roadmaps = getRoadmaps("pt");
  return routing.locales.flatMap((locale) =>
    roadmaps.map((r) => ({ locale, slug: r.data.slug }))
  );
}

export default async function RoadmapDetailPage({
  params,
}: {
  params: Promise<{ locale: AppLocale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const result = getRoadmapBySlug(locale, slug);
  if (!result) notFound();

  const common = await getTranslations("common");
  const nav = await getTranslations("nav");
  const { data: roadmap, isFallback, sourceFile } = result;

  return (
    <div className="space-y-6">
      <Link
        href="/roadmaps"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {nav("roadmaps")}
      </Link>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber">0{roadmap.order}</Badge>
          <Badge variant="outline">
            {common(`difficulty.${roadmap.difficulty}`)}
          </Badge>
          <Badge variant="secondary">
            <Clock className="h-3 w-3" />
            {roadmap.estimatedHours}
            {common("hours")}
          </Badge>
          <a
            href={`${SITE_CONFIG.editContentBaseUrl}/${sourceFile}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            {common("editOnGithub")}
          </a>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          {roadmap.title}
        </h1>
        <p className="max-w-3xl text-muted-foreground">{roadmap.description}</p>
      </div>

      <FallbackBanner show={isFallback} />

      <RoadmapTrack roadmap={roadmap} sourceFile={sourceFile} />
    </div>
  );
}
