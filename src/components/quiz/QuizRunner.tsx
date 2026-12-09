"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, XCircle, RotateCcw, ArrowRight, Trophy } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Card, ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/use-progress";
import type { Quiz } from "@/lib/content/schemas";

export function QuizRunner({ quiz }: { quiz: Quiz }) {
  const t = useTranslations("quizzes");
  const { recordQuizAttempt } = useProgress();

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = quiz.questions[index];
  const answered = selected !== null;
  const isCorrect = selected === current.correctIndex;

  const handleSelect = (optIndex: number) => {
    if (answered) return;
    setSelected(optIndex);
    if (optIndex === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 < quiz.questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      const finalScore = score;
      recordQuizAttempt(quiz.id, finalScore, quiz.questions.length);
      setFinished(true);
    }
  };

  const handleRetry = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const percent = Math.round((score / quiz.questions.length) * 100);
    return (
      <Card className="mx-auto max-w-2xl p-8 text-center space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-500">
          <Trophy className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">{quiz.title}</h2>
          <p className="text-base text-muted-foreground">
            {t("scoreSummary", {
              score,
              total: quiz.questions.length,
              percent,
            })}
          </p>
        </div>
        <ProgressBar value={percent} />
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
          >
            <RotateCcw className="h-4 w-4" />
            {t("retryQuiz")}
          </button>
          <Link
            href="/quizzes"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted"
          >
            {t("backToQuizzes")}
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {t("questionOf", {
              current: index + 1,
              total: quiz.questions.length,
            })}
          </span>
          <span className="font-mono">
            {score}/{quiz.questions.length}
          </span>
        </div>
        <ProgressBar value={((index + (answered ? 1 : 0)) / quiz.questions.length) * 100} />
      </div>

      <Card className="p-6 space-y-5">
        <h2 className="text-lg font-semibold leading-snug">{current.prompt}</h2>

        <div className="space-y-2.5">
          {current.options.map((opt, idx) => {
            let style =
              "border-border bg-background hover:border-amber-500/50 hover:bg-muted/50";
            if (answered) {
              if (idx === current.correctIndex) {
                style =
                  "border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200";
              } else if (idx === selected) {
                style =
                  "border-red-500 bg-red-500/10 text-red-900 dark:text-red-200";
              } else {
                style = "border-border opacity-60";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelect(idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${style}`}
              >
                <span>{opt}</span>
                {answered && idx === current.correctIndex && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                )}
                {answered && idx === selected && idx !== current.correctIndex && (
                  <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="space-y-4 border-t border-border pt-4">
            <div
              className={`rounded-lg p-4 text-sm ${
                isCorrect
                  ? "bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
                  : "bg-red-500/10 text-red-900 dark:text-red-200"
              }`}
            >
              <div className="mb-1 font-semibold">
                {isCorrect ? t("correct") : t("incorrect")} — {t("explanation")}:
              </div>
              <p className="leading-relaxed opacity-90">{current.explanation}</p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
              >
                {index + 1 < quiz.questions.length
                  ? t("nextQuestion")
                  : t("finishQuiz")}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
