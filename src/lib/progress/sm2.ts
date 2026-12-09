import type { SM2CardState } from "./types";

/**
 * SuperMemo-2 (SM-2) quality rating mapped to 4 ergonomic buttons:
 * - again (1): forgot completely -> reset repetitions
 * - hard  (3): recalled with significant effort
 * - good  (4): recalled with normal effort
 * - easy  (5): recalled effortlessly
 */
export type SM2Rating = "again" | "hard" | "good" | "easy";

const QUALITY_MAP: Record<SM2Rating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
};

export function createInitialCardState(now: Date = new Date()): SM2CardState {
  return {
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: now.toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

export function reviewCardSM2(
  current: SM2CardState | undefined,
  rating: SM2Rating,
  now: Date = new Date()
): SM2CardState {
  const state = current ?? createInitialCardState(now);
  const quality = QUALITY_MAP[rating];

  let repetitions = state.repetitions;
  let intervalDays = state.intervalDays;
  let easeFactor =
    state.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) {
      intervalDays = rating === "easy" ? 4 : 1;
    } else if (repetitions === 2) {
      intervalDays = rating === "hard" ? 4 : 6;
    } else {
      const multiplier = rating === "hard" ? 0.8 : rating === "easy" ? 1.3 : 1;
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor * multiplier));
    }
  }

  const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    repetitions,
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    nextReviewAt: nextDate.toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

export function isCardDue(
  state: SM2CardState | undefined,
  now: Date = new Date()
): boolean {
  if (!state) return true;
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}
