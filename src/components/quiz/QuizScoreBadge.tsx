"use client";

import { useTranslations } from "next-intl";
import { useProgress } from "@/hooks/use-progress";
import { Badge } from "@/components/ui/primitives";

export function QuizScoreBadge({
  quizId,
  totalQuestions,
}: {
  quizId: string;
  totalQuestions: number;
}) {
  const t = useTranslations("quizzes");
  const { snapshot, hydrated } = useProgress();
  const attempt = hydrated ? snapshot.quizzes[quizId] : undefined;

  if (!attempt) {
    return <Badge variant="outline">{t("notAttempted")}</Badge>;
  }

  const percent = Math.round((attempt.bestScore / totalQuestions) * 100);
  return (
    <Badge variant={percent >= 70 ? "success" : "warning"}>
      {t("bestScore")}: {attempt.bestScore}/{totalQuestions} ({percent}%)
    </Badge>
  );
}
