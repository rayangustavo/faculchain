"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Download, Upload, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Card, ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/use-progress";

interface TrackSummary {
  slug: string;
  title: string;
  topicIds: string[];
}

export function ProgressDashboard({
  tracks,
  totalQuizzes,
  totalFlashcards,
  totalArticles,
}: {
  tracks: TrackSummary[];
  totalQuizzes: number;
  totalFlashcards: number;
  totalArticles: number;
}) {
  const t = useTranslations("progress");
  const { snapshot, hydrated, exportJSON, importJSON, resetProgress } =
    useProgress();
  const fileRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const allTopicIds = tracks.flatMap((tr) => tr.topicIds);
  const completedTopics = hydrated
    ? allTopicIds.filter((id) => snapshot.topics[id]?.status === "completed")
        .length
    : 0;
  const completedQuizzes = hydrated ? Object.keys(snapshot.quizzes).length : 0;
  const reviewedFlashcards = hydrated
    ? Object.keys(snapshot.flashcards).length
    : 0;
  const readArticles = hydrated
    ? Object.values(snapshot.articles).filter((a) => a.read).length
    : 0;
  const savedArticles = hydrated
    ? Object.values(snapshot.articles).filter((a) => a.saved).length
    : 0;

  const handleExport = () => {
    const json = exportJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `faculchain-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      importJSON(text);
      setFeedback({ type: "success", text: t("importSuccess") });
    } catch {
      setFeedback({ type: "error", text: t("importError") });
    }
  };

  const handleReset = () => {
    if (window.confirm(t("resetConfirm"))) {
      resetProgress();
      setFeedback(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="text-xs text-muted-foreground">
            {t("topicsCompleted")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold">
            {completedTopics}
            <span className="text-base text-muted-foreground">
              /{allTopicIds.length}
            </span>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-muted-foreground">
            {t("quizzesCompleted")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold">
            {completedQuizzes}
            <span className="text-base text-muted-foreground">
              /{totalQuizzes}
            </span>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-muted-foreground">
            {t("flashcardsReviewed")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold">
            {reviewedFlashcards}
            <span className="text-base text-muted-foreground">
              /{totalFlashcards}
            </span>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-muted-foreground">
            {t("articlesRead")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold">
            {readArticles}
            <span className="text-base text-muted-foreground">
              /{totalArticles}
            </span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {t("articlesSaved", { count: savedArticles })}
          </div>
        </Card>
      </div>

      <Card className="p-6 space-y-5">
        <h2 className="text-lg font-bold">{t("byTrack")}</h2>
        <div className="space-y-4">
          {tracks.map((tr) => {
            const done = hydrated
              ? tr.topicIds.filter(
                  (id) => snapshot.topics[id]?.status === "completed"
                ).length
              : 0;
            const pct =
              tr.topicIds.length > 0
                ? Math.round((done / tr.topicIds.length) * 100)
                : 0;
            return (
              <div key={tr.slug} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <Link
                    href={`/roadmaps/${tr.slug}`}
                    className="font-medium hover:text-amber-500"
                  >
                    {tr.title}
                  </Link>
                  <span className="font-mono text-xs text-muted-foreground">
                    {done}/{tr.topicIds.length} ({pct}%)
                  </span>
                </div>
                <ProgressBar value={pct} />
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold">{t("backupTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("backupDesc")}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
          >
            <Download className="h-4 w-4" />
            {t("exportBtn")}
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition hover:bg-muted"
          >
            <Upload className="h-4 w-4" />
            {t("importBtn")}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImport(f);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
            {t("resetBtn")}
          </button>
        </div>

        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
              feedback.type === "success"
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "bg-red-500/10 text-red-700 dark:text-red-300"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </Card>
    </div>
  );
}
