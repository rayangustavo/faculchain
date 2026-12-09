import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { FallbackBanner } from "@/components/layout/FallbackBanner";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { getQuizById, getQuizzes } from "@/lib/content/loader";
import { routing, type AppLocale } from "@/i18n/routing";

export function generateStaticParams() {
  const quizzes = getQuizzes("pt");
  return routing.locales.flatMap((locale) =>
    quizzes.map((q) => ({ locale, quizId: q.data.id }))
  );
}

export default async function QuizDetailPage({
  params,
}: {
  params: Promise<{ locale: AppLocale; quizId: string }>;
}) {
  const { locale, quizId } = await params;
  setRequestLocale(locale);

  const result = getQuizById(locale, quizId);
  if (!result) notFound();

  const t = await getTranslations("quizzes");

  return (
    <div className="space-y-6">
      <Link
        href="/quizzes"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("backToQuizzes")}
      </Link>

      <div className="mx-auto max-w-2xl space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight">
          {result.data.title}
        </h1>
        <p className="text-sm text-muted-foreground">
          {result.data.description}
        </p>
      </div>

      <FallbackBanner show={result.isFallback} />

      <QuizRunner quiz={result.data} />
    </div>
  );
}
