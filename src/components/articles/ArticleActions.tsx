"use client";

import { Bookmark, CheckCircle2, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import { useProgress } from "@/hooks/use-progress";

export function ArticleActions({
  articleId,
  url,
}: {
  articleId: string;
  url: string;
}) {
  const t = useTranslations("articles");
  const { snapshot, hydrated, toggleArticleRead, toggleArticleSaved } =
    useProgress();

  const progress = hydrated ? snapshot.articles[articleId] : undefined;
  const isRead = progress?.read ?? false;
  const isSaved = progress?.saved ?? false;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
      >
        {t("readOriginal")}
        <ExternalLink className="h-4 w-4" />
      </a>

      <button
        type="button"
        onClick={() => toggleArticleRead(articleId)}
        aria-pressed={isRead}
        className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
          isRead
            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            : "border-border bg-background text-foreground hover:bg-muted"
        }`}
      >
        <CheckCircle2 className="h-4 w-4" />
        {isRead ? t("markedAsRead") : t("markAsRead")}
      </button>

      <button
        type="button"
        onClick={() => toggleArticleSaved(articleId)}
        aria-pressed={isSaved}
        className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
          isSaved
            ? "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300"
            : "border-border bg-background text-foreground hover:bg-muted"
        }`}
      >
        <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
        {isSaved ? t("saved") : t("saveForLater")}
      </button>
    </div>
  );
}
