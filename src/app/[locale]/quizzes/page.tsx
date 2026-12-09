import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, HelpCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, Card } from "@/components/ui/primitives";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { QuizScoreBadge } from "@/components/quiz/QuizScoreBadge";
import { getQuizzes, getRoadmaps } from "@/lib/content/loader";
import type { AppLocale } from "@/i18n/routing";

export default async function QuizzesPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("quizzes");
  const common = await getTranslations("common");
  const quizzes = getQuizzes(locale);
  const roadmaps = getRoadmaps(locale);
  const trackBySlug = Object.fromEntries(
    roadmaps.map((r) => [r.data.slug, r.data.title])
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("subtitle")}</p>
      </div>

      <FallbackBanner show={quizzes.some((q) => q.isFallback)} />

      <div className="grid gap-5 md:grid-cols-2">
        {quizzes.map(({ data: quiz }) => (
          <Card
            key={quiz.id}
            className="flex flex-col justify-between p-6 space-y-5"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="amber">
                  {trackBySlug[quiz.roadmapSlug] ?? quiz.roadmapSlug}
                </Badge>
                <Badge variant="outline">
                  {common(`difficulty.${quiz.difficulty}`)}
                </Badge>
                <QuizScoreBadge
                  quizId={quiz.id}
                  totalQuestions={quiz.questions.length}
                />
              </div>
              <h2 className="text-xl font-bold">{quiz.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {quiz.description}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <HelpCircle className="h-3.5 w-3.5" />
                {quiz.questions.length} {t("questionsCount")}
              </span>
              <Link
                href={`/quizzes/${quiz.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400"
              >
                {t("startQuiz")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
