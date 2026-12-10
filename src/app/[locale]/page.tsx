import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  BookOpen,
  Clock,
  GitBranch,
  HelpCircle,
  Layers,
  Map,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, Card } from "@/components/ui/primitives";
import { RoadmapCardProgress } from "@/components/roadmap/RoadmapCardProgress";
import { getArticles, getRoadmaps } from "@/lib/content/loader";
import type { AppLocale } from "@/i18n/routing";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home");
  const articlesT = await getTranslations("articles");
  const common = await getTranslations("common");
  const roadmaps = getRoadmaps(locale);
  const classicArticles = getArticles(locale)
    .data.filter((a) => a.classic)
    .slice(0, 3);

  const features = [
    {
      icon: Map,
      title: t("features.roadmapsTitle"),
      desc: t("features.roadmapsDesc"),
      href: "/roadmaps",
    },
    {
      icon: HelpCircle,
      title: t("features.quizzesTitle"),
      desc: t("features.quizzesDesc"),
      href: "/quizzes",
    },
    {
      icon: Layers,
      title: t("features.flashcardsTitle"),
      desc: t("features.flashcardsDesc"),
      href: "/flashcards",
    },
    {
      icon: BookOpen,
      title: t("features.libraryTitle"),
      desc: t("features.libraryDesc"),
      href: "/papers",
    },
  ];

  return (
    <div className="space-y-16">
      <section className="mx-auto max-w-3xl space-y-6 pt-4 text-center">
        <Badge variant="amber" className="mx-auto">
          {t("badge")}
        </Badge>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          {t("heroTitle")}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t("heroSubtitle")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/roadmaps"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
          >
            {t("ctaStart")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-sm font-medium transition hover:bg-muted"
          >
            {t("ctaAbout")}
          </Link>
        </div>
        <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          {t("localFirstNote")}
        </p>
      </section>

      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            {t("tracksTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("tracksSubtitle")}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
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
                <Card className="flex h-full flex-col justify-between p-5 transition group-hover:border-amber-500/60 group-hover:shadow-md">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                        0{roadmap.order}
                      </span>
                      <Badge variant="outline">
                        {common(`difficulty.${roadmap.difficulty}`)}
                      </Badge>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold group-hover:text-amber-600 dark:group-hover:text-amber-400">
                        {roadmap.title}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {roadmap.subtitle}
                      </p>
                    </div>
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {roadmap.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-border pt-4">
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
                    </div>
                    <RoadmapCardProgress topicIds={topicIds} />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">
              {t("classicArticlesTitle")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("classicArticlesSubtitle")}
            </p>
          </div>
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:underline dark:text-amber-400"
          >
            {articlesT("viewAll")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {classicArticles.map((article) => (
            <Link
              key={article.id}
              href={`/articles/${article.id}`}
              className="group block"
            >
              <Card className="flex h-full flex-col justify-between space-y-4 p-5 transition group-hover:border-amber-500/60 group-hover:shadow-md">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="amber">
                      <Sparkles className="h-3 w-3" />
                      {articlesT("classicBadge")}
                    </Badge>
                    <Badge variant="secondary">
                      {articlesT(`categories.${article.category}`)}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold leading-snug group-hover:text-amber-600 dark:group-hover:text-amber-400">
                    {article.title}
                  </h3>
                  <div className="text-xs font-medium text-muted-foreground">
                    {article.authors} · {article.year}
                  </div>
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {article.summary}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {articlesT("readingTime", {
                      minutes: article.readingMinutes,
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    {articlesT("viewGuide")}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">
          {t("featuresTitle")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Link key={f.title} href={f.href} className="group block">
                <Card className="h-full p-5 space-y-3 transition group-hover:border-amber-500/50">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {f.desc}
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
