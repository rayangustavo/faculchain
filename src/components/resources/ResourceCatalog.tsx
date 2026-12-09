"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink, Search, CheckCircle2 } from "lucide-react";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { Badge, Card } from "@/components/ui/primitives";
import { SITE_CONFIG } from "@/lib/site";
import type {
  BookItem,
  CourseItem,
  Difficulty,
  PaperItem,
  ProjectItem,
} from "@/lib/content/schemas";

type CatalogKind = "courses" | "books" | "papers" | "projects";

type CatalogItem = CourseItem | BookItem | PaperItem | ProjectItem;

export function ResourceCatalog({
  kind,
  items,
  trackLabels,
}: {
  kind: CatalogKind;
  items: CatalogItem[];
  trackLabels: Record<string, string>;
}) {
  const t = useTranslations("resources");
  const common = useTranslations("common");

  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("all");
  const [difficulty, setDifficulty] = useState<"all" | Difficulty>("all");

  const tracks = useMemo(
    () => Array.from(new Set(items.map((i) => i.track))),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (track !== "all" && item.track !== track) return false;
      if (difficulty !== "all" && item.difficulty !== difficulty) return false;
      if (!q) return true;
      const haystack = JSON.stringify(item).toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query, track, difficulty]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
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
          >
            <option value="all">{common("all")}</option>
            {tracks.map((tr) => (
              <option key={tr} value={tr}>
                {trackLabels[tr] ?? tr}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as "all" | Difficulty)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-amber-500"
          >
            <option value="all">{common("all")}</option>
            <option value="beginner">{common("difficulty.beginner")}</option>
            <option value="intermediate">{common("difficulty.intermediate")}</option>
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

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          {common("emptyResults")}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            if (kind === "projects") {
              const proj = item as ProjectItem;
              return (
                <Card key={proj.id} className="flex flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="amber">
                        {trackLabels[proj.track] ?? proj.track}
                      </Badge>
                      <Badge variant="outline">
                        {common(`difficulty.${proj.difficulty}`)}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-bold">{proj.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {proj.description}
                    </p>
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("objectives")}
                      </div>
                      <ul className="space-y-1 text-xs text-muted-foreground">
                        {proj.objectives.map((obj) => (
                          <li key={obj} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {proj.stack.map((s) => (
                        <Badge key={s} variant="secondary">
                          {s}
                        </Badge>
                      ))}
                    </div>
                    {proj.referenceUrl && (
                      <a
                        href={proj.referenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 hover:underline dark:text-amber-400"
                      >
                        {t("openResource")}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </Card>
              );
            }

            const url = "url" in item ? item.url : "#";
            const summary =
              "description" in item ? item.description : (item as PaperItem).summary;
            const metaLine =
              kind === "courses"
                ? (item as CourseItem).provider
                : `${(item as BookItem | PaperItem).authors} · ${(item as BookItem | PaperItem).year}`;

            return (
              <Card key={item.id} className="flex flex-col justify-between p-5 space-y-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="amber">
                      {trackLabels[item.track] ?? item.track}
                    </Badge>
                    <Badge variant="outline">
                      {common(`difficulty.${item.difficulty}`)}
                    </Badge>
                    {"free" in item && (
                      <Badge variant={item.free ? "success" : "secondary"}>
                        {item.free ? t("freeBadge") : t("paidBadge")}
                      </Badge>
                    )}
                    {"language" in item && (
                      <span className="font-mono text-[10px] uppercase text-muted-foreground">
                        {item.language}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold leading-snug">{item.title}</h3>
                  <div className="text-xs font-medium text-muted-foreground">
                    {metaLine}
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {summary}
                  </p>
                </div>

                <div className="pt-2">
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600 hover:underline dark:text-amber-400"
                  >
                    {t("openResource")}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
