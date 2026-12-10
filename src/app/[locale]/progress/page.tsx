import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProgressDashboard } from "@/components/progress/ProgressDashboard";
import {
  getArticles,
  getFlashcardDecks,
  getQuizzes,
  getRoadmaps,
} from "@/lib/content/loader";
import type { AppLocale } from "@/i18n/routing";

export default async function ProgressPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("progress");
  const roadmaps = getRoadmaps(locale);
  const quizzes = getQuizzes(locale);
  const decks = getFlashcardDecks(locale);
  const articles = getArticles(locale);

  const tracks = roadmaps.map(({ data }) => ({
    slug: data.slug,
    title: data.title,
    topicIds: data.stages.flatMap((s) => s.topics.map((tp) => tp.id)),
  }));
  const totalFlashcards = decks.reduce((acc, d) => acc + d.data.cards.length, 0);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("subtitle")}</p>
      </div>

      <ProgressDashboard
        tracks={tracks}
        totalQuizzes={quizzes.length}
        totalFlashcards={totalFlashcards}
        totalArticles={articles.data.length}
      />
    </div>
  );
}
