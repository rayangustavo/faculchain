"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  Search,
  Sparkles,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { Badge, Card } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/use-progress";
import { SITE_CONFIG } from "@/lib/site";
import type {
  ArticleCategory,
  ArticleItem,
  Difficulty,
} from "@/lib/content/schemas";

type StatusFilter = "all" | "classic" | "saved" | "read" | "unread";

const CATEGORIES: ArticleCategory[] = [
  "classic",
  "deep-dive",
  "post-mortem",
  "architecture",
  "essay",
];

export function ArticleCatalog({
  items,
  trackLabels,
}: {
  items: ArticleItem[];
  trackLabels: Record<string, string>;
}) {
  const t = useTranslations("articles");
  const common = useTranslations("common");
  const { snapshot, hydrated, toggleArticleRead, toggleArticleSaved } =
    useProgress();

  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("all");
  const [category, setCategory] = useState<"all" | ArticleCategory>("all");
  const [difficulty, setDifficulty] = useState<"all" | Difficulty>("all");
  const [status, setStatus] = useState<StatusFilter>("all");

  const tracks = useMemo(
    () => Array.from(new Set(items.map((i) => i.track))),
    [items]
  );

  const stats = useMemo(() => {
    if (!hydrated) return { read: 0, saved: 0 };
    let read = 0;
    let saved = 0;
    for (const item of items) {
      const state = snapshot.articles[item.id];
      if (state?.read) read += 1;
      if (state?.saved) saved += 1;
    }
    return { read, saved };
  }, [hydrated, items, snapshot.articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (track !== "all" && item.track !== track) return false;
      if (category !== "all" && item.category !== category) return false;
      if (difficulty !== "all" && item.difficulty !== difficulty) return false;

      const state = hydrated ? snapshot.articles[item.id] : undefined;
      if (status === "classic" && !item.classic) return false;
      if (status === "saved" && !state?.saved) return false;
      if (status === "read" && !state?.read) return false;
      if (status === "unread" && state?.read) return false;

      if (!q) return true;
      const haystack = [
        item.title,
        item.authors,
        item.source,
        item.summary,
        item.whyRead,
        ...item.keyTakeaways,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query, track, category, difficulty, status, hydrated, snapshot.articles]);

  const hasFilters =
    query.trim() !== "" ||
    track !== "all" ||
    category !== "all" ||
    difficulty !== "all" ||
    status !== "all";

  const resetFilters = () => {
    setQuery("");
    setTrack("all");
    setCategory("all");
    setDifficulty("all");
    setStatus("all");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={common("search")}
              className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-amber-500"
              aria-label={t("filterTrack")}
            >
              <option value="all">{t("allTracks")}</option>
              {tracks.map((tr) => (
                <option key={tr} value={tr}>
                  {trackLabels[tr] ?? tr}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as "all" | ArticleCategory)
              }
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-amber-500"
              aria-label={t("filterCategory")}
            >
              <option value="all">{t("allCategories")}</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`categories.${cat}`)}
                </option>
              ))}
            </select>

            <select
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as "all" | Difficulty)
              }
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-amber-500"
              aria-label={t("filterDifficulty")}
            >
              <option value="all">{t("allDifficulties")}</option>
              <option value="beginner">{common("difficulty.beginner")}</option>
              <option value="intermediate">
                {common("difficulty.intermediate")}
              </option>
              <option value="advanced">{common("difficulty.advanced")}</option>
            </select>

            <a
              href={SITE_CONFIG.suggestResourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground transition hover:bg-muted"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              {common("suggestResource")}
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "classic", "saved", "read", "unread"] as StatusFilter[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatus(tab)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    status === tab
                      ? "bg-amber-500 text-zinc-950"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t(`statusFilters.${tab}`)}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              {t("progressSummary", {
                read: stats.read,
                total: items.length,
                saved: stats.saved,
              })}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-amber-600 hover:underline dark:text-amber-400"
              >
                {common("resetFilters")}
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          {common("emptyResults")}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((article) => {
            const state = hydrated ? snapshot.articles[article.id] : undefined;
            const isRead = state?.read ?? false;
            const isSaved = state?.saved ?? false;

            return (
              <Card
                key={article.id}
                className={`flex flex-col justify-between space-y-4 p-5 transition ${
                  isRead ? "border-emerald-500/35" : ""
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {article.classic && (
                      <Badge variant="amber">
                        <Sparkles className="h-3 w-3" />
                        {t("classicBadge")}
                      </Badge>
                    )}
                    <Badge variant="secondary">
                      {t(`categories.${article.category}`)}
                    </Badge>
                    <Badge variant="outline">
                      {trackLabels[article.track] ?? article.track}
                    </Badge>
                    <Badge variant="outline">
                      {common(`difficulty.${article.difficulty}`)}
                    </Badge>
                  </div>

                  <Link
                    href={`/articles/${article.id}`}
                    className="block text-lg font-bold leading-snug transition hover:text-amber-600 dark:hover:text-amber-400"
                  >
                    {article.title}
                  </Link>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted-foreground">
                    <span>{article.authors}</span>
                    <span>·</span>
                    <span>{article.source}</span>
                    <span>·</span>
                    <span>{article.year}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {t("readingTime", { minutes: article.readingMinutes })}
                    </span>
                    <span className="font-mono text-[10px] uppercase">
                      {article.language}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {article.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/articles/${article.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:underline dark:text-amber-400"
                    >
                      {t("viewGuide")}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      {t("originalShort")}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleArticleRead(article.id)}
                      aria-pressed={isRead}
                      title={isRead ? t("markedAsRead") : t("markAsRead")}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition ${
                        isRead
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">
                        {isRead ? t("readShort") : t("markReadShort")}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleArticleSaved(article.id)}
                      aria-pressed={isSaved}
                      title={isSaved ? t("saved") : t("saveForLater")}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition ${
                        isSaved
                          ? "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                          : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
