import { z } from "zod";

export const TopicStatusSchema = z.enum(["not_started", "in_progress", "completed"]);
export type TopicStatus = z.infer<typeof TopicStatusSchema>;

export const TopicProgressSchema = z.object({
  status: TopicStatusSchema,
  completedSubtopics: z.array(z.string()).default([]),
  updatedAt: z.string(),
});
export type TopicProgress = z.infer<typeof TopicProgressSchema>;

export const QuizProgressSchema = z.object({
  bestScore: z.number().int().nonnegative(),
  totalQuestions: z.number().int().positive(),
  attempts: z.number().int().positive(),
  lastAttemptAt: z.string(),
});
export type QuizProgress = z.infer<typeof QuizProgressSchema>;

export const SM2CardStateSchema = z.object({
  repetitions: z.number().int().nonnegative(),
  intervalDays: z.number().int().nonnegative(),
  easeFactor: z.number().min(1.3),
  nextReviewAt: z.string(),
  lastReviewedAt: z.string(),
});
export type SM2CardState = z.infer<typeof SM2CardStateSchema>;

export const ArticleProgressSchema = z.object({
  read: z.boolean().default(false),
  saved: z.boolean().default(false),
  updatedAt: z.string(),
});
export type ArticleProgress = z.infer<typeof ArticleProgressSchema>;

export const UserProgressSnapshotSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string(),
  topics: z.record(z.string(), TopicProgressSchema).default({}),
  quizzes: z.record(z.string(), QuizProgressSchema).default({}),
  flashcards: z.record(z.string(), SM2CardStateSchema).default({}),
  articles: z.record(z.string(), ArticleProgressSchema).default({}),
});
export type UserProgressSnapshot = z.infer<typeof UserProgressSnapshotSchema>;

export interface ProgressStore {
  load(): UserProgressSnapshot;
  save(snapshot: UserProgressSnapshot): void;
  reset(): UserProgressSnapshot;
  exportJSON(): string;
  importJSON(raw: string): UserProgressSnapshot;
}

export function createEmptySnapshot(): UserProgressSnapshot {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    topics: {},
    quizzes: {},
    flashcards: {},
    articles: {},
  };
}
