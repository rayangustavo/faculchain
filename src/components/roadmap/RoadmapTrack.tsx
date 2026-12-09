"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  CheckCircle2,
  Circle,
  Clock,
  Disc,
  GitBranch,
  ChevronRight,
} from "lucide-react";
import { Badge, Card, ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/use-progress";
import { TopicDrawer } from "./TopicDrawer";
import type { Roadmap, Topic } from "@/lib/content/schemas";
import type { TopicStatus } from "@/lib/progress/types";

export function RoadmapTrack({
  roadmap,
  sourceFile,
}: {
  roadmap: Roadmap;
  sourceFile: string;
}) {
  const t = useTranslations("roadmaps");
  const common = useTranslations("common");
  const { snapshot, hydrated } = useProgress();
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  const allTopics = roadmap.stages.flatMap((s) => s.topics);
  const completedCount = hydrated
    ? allTopics.filter((topic) => snapshot.topics[topic.id]?.status === "completed")
        .length
    : 0;
  const percent =
    allTopics.length > 0
      ? Math.round((completedCount / allTopics.length) * 100)
      : 0;

  const getStatus = (topicId: string): TopicStatus =>
    hydrated ? snapshot.topics[topicId]?.status ?? "not_started" : "not_started";

  return (
    <div className="space-y-8">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <span className="text-sm font-medium">{t("trackProgress")}</span>
          <span className="font-mono text-sm font-semibold">
            {completedCount}/{allTopics.length} ({percent}%)
          </span>
        </div>
        <ProgressBar value={percent} />
      </Card>

      <div className="relative space-y-8 before:absolute before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-border sm:before:left-6">
        {roadmap.stages
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((stage) => {
            const stageCompleted = hydrated
              ? stage.topics.filter(
                  (tp) => snapshot.topics[tp.id]?.status === "completed"
                ).length
              : 0;

            return (
              <section key={stage.id} className="relative pl-11 sm:pl-16">
                <div className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-amber-500 bg-background font-mono text-xs font-bold text-amber-600 dark:text-amber-400 sm:left-2 sm:h-9 sm:w-9">
                  {stage.order}
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold tracking-tight">
                        {stage.title}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {stage.description}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {stageCompleted}/{stage.topics.length} {common("topics")}
                    </Badge>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {stage.topics.map((topic) => {
                      const status = getStatus(topic.id);
                      const subDone = hydrated
                        ? snapshot.topics[topic.id]?.completedSubtopics?.length ?? 0
                        : 0;

                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setSelectedTopic(topic)}
                          className={`group flex flex-col justify-between gap-3 rounded-xl border p-4 text-left transition hover:border-amber-500/60 hover:shadow-sm ${
                            status === "completed"
                              ? "border-emerald-500/40 bg-emerald-500/5"
                              : status === "in_progress"
                              ? "border-amber-500/40 bg-amber-500/5"
                              : "border-border bg-card"
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {status === "completed" ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                ) : status === "in_progress" ? (
                                  <Disc className="h-4 w-4 shrink-0 text-amber-500" />
                                ) : (
                                  <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                                )}
                                <h3 className="font-semibold leading-snug group-hover:text-amber-600 dark:group-hover:text-amber-400">
                                  {topic.title}
                                </h3>
                              </div>
                              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" />
                            </div>
                            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {topic.summary}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground">
                            <div className="flex items-center gap-3">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {topic.estimatedMinutes} {common("minutes")}
                              </span>
                              <span className="font-mono">
                                {subDone}/{topic.subtopics.length}
                              </span>
                            </div>
                            {topic.prerequisites.length > 0 && (
                              <span className="inline-flex items-center gap-1 font-mono text-[10px]">
                                <GitBranch className="h-3 w-3" />
                                {topic.prerequisites.length}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
      </div>

      <TopicDrawer
        topic={selectedTopic}
        roadmapSlug={roadmap.slug}
        sourceFile={sourceFile}
        onClose={() => setSelectedTopic(null)}
      />
    </div>
  );
}
