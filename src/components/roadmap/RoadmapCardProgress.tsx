"use client";

import { useProgress } from "@/hooks/use-progress";
import { ProgressBar } from "@/components/ui/primitives";

export function RoadmapCardProgress({ topicIds }: { topicIds: string[] }) {
  const { snapshot, hydrated } = useProgress();
  const total = topicIds.length;
  const completed = hydrated
    ? topicIds.filter((id) => snapshot.topics[id]?.status === "completed").length
    : 0;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {completed}/{total}
        </span>
        <span className="font-mono font-medium text-foreground">{percent}%</span>
      </div>
      <ProgressBar value={percent} />
    </div>
  );
}
