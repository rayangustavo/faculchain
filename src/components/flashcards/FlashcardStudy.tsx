"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckCircle2, Eye, RotateCw } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { useProgress } from "@/hooks/use-progress";
import { isCardDue, type SM2Rating } from "@/lib/progress/sm2";
import type { FlashcardDeck } from "@/lib/content/schemas";

export function FlashcardStudy({ decks }: { decks: FlashcardDeck[] }) {
  const t = useTranslations("flashcards");
  const common = useTranslations("common");
  const searchParams = useSearchParams();
  const initialTrack = searchParams.get("track") ?? "all";

  const [selectedTrack, setSelectedTrack] = useState<string>(initialTrack);
  const [practiceAll, setPracticeAll] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [cursor, setCursor] = useState(0);

  const { snapshot, hydrated, reviewFlashcard } = useProgress();

  const allCards = useMemo(() => {
    return decks
      .filter((d) => selectedTrack === "all" || d.roadmapSlug === selectedTrack)
      .flatMap((d) =>
        d.cards.map((card) => ({
          ...card,
          deckTitle: d.title,
          roadmapSlug: d.roadmapSlug,
        }))
      );
  }, [decks, selectedTrack]);

  const dueCards = useMemo(() => {
    if (!hydrated) return allCards;
    return allCards.filter((card) => isCardDue(snapshot.flashcards[card.id]));
  }, [allCards, hydrated, snapshot.flashcards]);

  const masteredCount = useMemo(() => {
    if (!hydrated) return 0;
    return allCards.filter(
      (c) => (snapshot.flashcards[c.id]?.repetitions ?? 0) >= 3
    ).length;
  }, [allCards, hydrated, snapshot.flashcards]);

  const queue = practiceAll ? allCards : dueCards;
  const activeCard = queue[cursor % Math.max(1, queue.length)];

  const handleRate = useCallback(
    (rating: SM2Rating) => {
      if (!activeCard) return;
      reviewFlashcard(activeCard.id, rating);
      setFlipped(false);
      if (practiceAll) {
        setCursor((c) => (c + 1) % Math.max(1, queue.length));
      } else {
        setCursor(0);
      }
    },
    [activeCard, practiceAll, queue.length, reviewFlashcard]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === "1") handleRate("again");
        if (e.key === "2") handleRate("hard");
        if (e.key === "3") handleRate("good");
        if (e.key === "4") handleRate("easy");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flipped, handleRate]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="text-xs text-muted-foreground">{t("dueToday")}</div>
          <div className="mt-1 font-mono text-2xl font-bold text-amber-500">
            {dueCards.length}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-muted-foreground">{t("totalCards")}</div>
          <div className="mt-1 font-mono text-2xl font-bold">
            {allCards.length}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-muted-foreground">{t("mastered")}</div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-500">
            {masteredCount}
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedTrack("all");
            setPracticeAll(false);
            setFlipped(false);
            setCursor(0);
          }}
          className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
            selectedTrack === "all"
              ? "bg-amber-500 text-zinc-950"
              : "border border-border bg-card text-muted-foreground hover:bg-muted"
          }`}
        >
          {common("all")}
        </button>
        {decks.map((d) => (
          <button
            key={d.roadmapSlug}
            type="button"
            onClick={() => {
              setSelectedTrack(d.roadmapSlug);
              setPracticeAll(false);
              setFlipped(false);
              setCursor(0);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              selectedTrack === d.roadmapSlug
                ? "bg-amber-500 text-zinc-950"
                : "border border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            {d.title}
          </button>
        ))}
      </div>

      {queue.length === 0 || !activeCard ? (
        <Card className="mx-auto max-w-2xl p-10 text-center space-y-4">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <h2 className="text-xl font-bold">{t("allDoneTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("allDoneDesc")}</p>
          {allCards.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPracticeAll(true);
                setCursor(0);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
            >
              <RotateCw className="h-4 w-4" />
              {t("practiceAnyway")}
            </button>
          )}
        </Card>
      ) : (
        <Card className="mx-auto max-w-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="amber">{activeCard.deckTitle}</Badge>
              <Badge variant="outline">
                {common(`difficulty.${activeCard.difficulty}`)}
              </Badge>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {(cursor % queue.length) + 1}/{queue.length}
            </span>
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            className="flex min-h-56 cursor-pointer flex-col justify-center rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center transition hover:border-amber-500/50"
          >
            <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {flipped ? t("backLabel") : t("frontLabel")}
            </div>
            <p className="text-lg font-medium leading-relaxed whitespace-pre-line">
              {flipped ? activeCard.back : activeCard.front}
            </p>
          </div>

          {!flipped ? (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
            >
              <Eye className="h-4 w-4" />
              {t("showAnswer")}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => handleRate("again")}
                className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-500/20 dark:text-red-300"
              >
                {t("ratings.again")}
              </button>
              <button
                type="button"
                onClick={() => handleRate("hard")}
                className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/20 dark:text-amber-300"
              >
                {t("ratings.hard")}
              </button>
              <button
                type="button"
                onClick={() => handleRate("good")}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                {t("ratings.good")}
              </button>
              <button
                type="button"
                onClick={() => handleRate("easy")}
                className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/20 dark:text-sky-300"
              >
                {t("ratings.easy")}
              </button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
