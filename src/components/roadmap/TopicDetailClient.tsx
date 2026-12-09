"use client";

import { useTranslations } from "next-intl";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  HelpCircle,
  Layers,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, Card } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/use-progress";
import type { Topic } from "@/lib/content/schemas";
import type { TopicStatus } from "@/lib/progress/types";

export function TopicDetailClient({
  topic,
  roadmapSlug,
}: {
  topic: Topic;
  roadmapSlug: string;
}) {
  const t = useTranslations("roadmaps");
  const common = useTranslations("common");
  const { snapshot, setTopicStatus, toggleSubtopic } = useProgress();

  const progress = snapshot.topics[topic.id];
  const status: TopicStatus = progress?.status ?? "not_started";
  const completedSubtopics = new Set(progress?.completedSubtopics ?? []);
  const statuses: TopicStatus[] = ["not_started", "in_progress", "completed"];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">{t("subtopics")}</h2>
            <span className="font-mono text-xs text-muted-foreground">
              {completedSubtopics.size}/{topic.subtopics.length}
            </span>
          </div>
          <div className="space-y-2">
            {topic.subtopics.map((sub) => {
              const checked = completedSubtopics.has(sub);
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() =>
                    toggleSubtopic(topic.id, sub, topic.subtopics.length)
                  }
                  className="flex w-full items-center gap-3 rounded-lg border border-border bg-background/60 px-4 py-3 text-left text-sm transition hover:bg-muted/60"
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
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold">{t("resources")}</h2>
          <div className="space-y-2.5">
            {topic.resources.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 p-4 transition hover:border-amber-500/50 hover:bg-muted/50"
              >
                <div className="min-w-0 space-y-1">
                  <div className="font-medium">{res.title}</div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {common(`resourceTypes.${res.type}`)}
                    </Badge>
                    <span className="font-mono text-xs uppercase text-muted-foreground">
                      {res.language}
                    </span>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
              </a>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="p-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("statusLabel")}
          </h2>
          <div className="flex flex-col gap-2">
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setTopicStatus(topic.id, s)}
                className={`rounded-lg border px-3 py-2 text-left text-sm font-medium transition ${
                  status === s
                    ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                    : "border-border bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {common(`status.${s}`)}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("practice")}
          </h2>
          <div className="flex flex-col gap-2">
            {topic.quizId && (
              <Link
                href={`/quizzes/${topic.quizId}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
              >
                <HelpCircle className="h-4 w-4" />
                {t("takeQuiz")}
              </Link>
            )}
            <Link
              href={`/flashcards?track=${roadmapSlug}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium transition hover:bg-muted"
            >
              <Layers className="h-4 w-4" />
              {t("reviewFlashcards")}
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
