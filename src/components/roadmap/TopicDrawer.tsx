"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Layers,
  PlayCircle,
  X,
  ArrowUpRight,
  HelpCircle,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/primitives";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { useProgress } from "@/hooks/use-progress";
import { SITE_CONFIG } from "@/lib/site";
import type { Topic } from "@/lib/content/schemas";
import type { TopicStatus } from "@/lib/progress/types";

export function TopicDrawer({
  topic,
  roadmapSlug,
  sourceFile,
  onClose,
}: {
  topic: Topic | null;
  roadmapSlug: string;
  sourceFile: string;
  onClose: () => void;
}) {
  const t = useTranslations("roadmaps");
  const common = useTranslations("common");
  const { snapshot, setTopicStatus, toggleSubtopic } = useProgress();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (topic) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topic, onClose]);

  if (!topic) return null;

  const progress = snapshot.topics[topic.id];
  const status: TopicStatus = progress?.status ?? "not_started";
  const completedSubtopics = new Set(progress?.completedSubtopics ?? []);

  const statuses: TopicStatus[] = ["not_started", "in_progress", "completed"];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-xl flex-col border-l border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">
                <Clock className="h-3 w-3" />
                {topic.estimatedMinutes} {common("minutes")}
              </Badge>
              <Link
                href={`/roadmaps/${roadmapSlug}/${topic.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 hover:underline dark:text-amber-400"
              >
                {t("openTopicPage")}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <h2 className="text-xl font-bold leading-snug">{topic.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {topic.summary}
          </p>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("statusLabel")}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {statuses.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTopicStatus(topic.id, s)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    status === s
                      ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      : "border-border bg-background text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {common(`status.${s}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("subtopics")}
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {completedSubtopics.size}/{topic.subtopics.length}
              </span>
            </div>
            <div className="space-y-1.5">
              {topic.subtopics.map((sub) => {
                const checked = completedSubtopics.has(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() =>
                      toggleSubtopic(topic.id, sub, topic.subtopics.length)
                    }
                    className="flex w-full items-center gap-3 rounded-lg border border-border bg-background/60 px-3 py-2.5 text-left text-sm transition hover:bg-muted/60"
                  >
                    {checked ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                    <span
                      className={
                        checked ? "line-through text-muted-foreground" : ""
                      }
                    >
                      {sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("resources")}
            </h3>
            <div className="space-y-2">
              {topic.resources.map((res) => (
                <a
                  key={res.url}
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 p-3 transition hover:border-amber-500/50 hover:bg-muted/50"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="truncate text-sm font-medium">
                      {res.title}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        {common(`resourceTypes.${res.type}`)}
                      </Badge>
                      <span className="font-mono text-[10px] uppercase text-muted-foreground">
                        {res.language}
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-border bg-muted/40 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("practice")}
            </h3>
            <div className="flex flex-wrap gap-2">
              {topic.quizId && (
                <Link
                  href={`/quizzes/${topic.quizId}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {t("takeQuiz")}
                </Link>
              )}
              <Link
                href={`/flashcards?track=${roadmapSlug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium transition hover:bg-muted"
              >
                <Layers className="h-3.5 w-3.5" />
                {t("reviewFlashcards")}
              </Link>
              <Link
                href={`/roadmaps/${roadmapSlug}/${topic.id}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium transition hover:bg-muted"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                {t("openTopicPage")}
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-border px-5 py-3">
          <a
            href={`${SITE_CONFIG.editContentBaseUrl}/${sourceFile}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            {common("editOnGithub")}
          </a>
        </div>
      </aside>
    </div>
  );
}
