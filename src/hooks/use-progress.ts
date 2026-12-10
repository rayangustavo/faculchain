"use client";

import { useCallback, useSyncExternalStore } from "react";
import { defaultProgressStore } from "@/lib/progress/local-store";
import { reviewCardSM2, type SM2Rating } from "@/lib/progress/sm2";
import {
  createEmptySnapshot,
  type TopicStatus,
  type UserProgressSnapshot,
} from "@/lib/progress/types";

const CHANGE_EVENT = "faculchain:progress-updated";
const SERVER_SNAPSHOT: UserProgressSnapshot = {
  version: 1,
  updatedAt: "",
  topics: {},
  quizzes: {},
  flashcards: {},
  articles: {},
};

let cachedRaw: string | null | undefined;
let cachedSnapshot: UserProgressSnapshot = SERVER_SNAPSHOT;

function getClientSnapshot(): UserProgressSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  const raw = window.localStorage.getItem("faculchain:progress:v1");
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSnapshot = defaultProgressStore.load();
  }
  return cachedSnapshot;
}

function getServerSnapshot(): UserProgressSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(callback: () => void): () => void {
  const handler = () => {
    cachedRaw = undefined;
    callback();
  };
  window.addEventListener(CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function subscribeHydration(): () => void {
  return () => {};
}

export function useProgress() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const commit = useCallback((next: UserProgressSnapshot) => {
    defaultProgressStore.save(next);
    cachedRaw = undefined;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const setTopicStatus = useCallback(
    (topicId: string, status: TopicStatus) => {
      const current = defaultProgressStore.load();
      const prev = current.topics[topicId];
      commit({
        ...current,
        topics: {
          ...current.topics,
          [topicId]: {
            status,
            completedSubtopics: prev?.completedSubtopics ?? [],
            updatedAt: new Date().toISOString(),
          },
        },
      });
    },
    [commit]
  );

  const toggleSubtopic = useCallback(
    (topicId: string, subtopic: string, totalSubtopics: number) => {
      const current = defaultProgressStore.load();
      const prev = current.topics[topicId];
      const existing = new Set(prev?.completedSubtopics ?? []);
      if (existing.has(subtopic)) {
        existing.delete(subtopic);
      } else {
        existing.add(subtopic);
      }
      const nextList = Array.from(existing);
      let nextStatus: TopicStatus = prev?.status ?? "not_started";
      if (nextList.length === 0 && nextStatus === "in_progress") {
        nextStatus = "not_started";
      } else if (nextList.length > 0 && nextList.length < totalSubtopics) {
        nextStatus = "in_progress";
      } else if (nextList.length >= totalSubtopics && totalSubtopics > 0) {
        nextStatus = "completed";
      }

      commit({
        ...current,
        topics: {
          ...current.topics,
          [topicId]: {
            status: nextStatus,
            completedSubtopics: nextList,
            updatedAt: new Date().toISOString(),
          },
        },
      });
    },
    [commit]
  );

  const recordQuizAttempt = useCallback(
    (quizId: string, score: number, totalQuestions: number) => {
      const current = defaultProgressStore.load();
      const prev = current.quizzes[quizId];
      commit({
        ...current,
        quizzes: {
          ...current.quizzes,
          [quizId]: {
            bestScore: Math.max(prev?.bestScore ?? 0, score),
            totalQuestions,
            attempts: (prev?.attempts ?? 0) + 1,
            lastAttemptAt: new Date().toISOString(),
          },
        },
      });
    },
    [commit]
  );

  const reviewFlashcard = useCallback(
    (cardId: string, rating: SM2Rating) => {
      const current = defaultProgressStore.load();
      const nextState = reviewCardSM2(current.flashcards[cardId], rating);
      commit({
        ...current,
        flashcards: {
          ...current.flashcards,
          [cardId]: nextState,
        },
      });
    },
    [commit]
  );

  const toggleArticleRead = useCallback(
    (articleId: string) => {
      const current = defaultProgressStore.load();
      const prev = current.articles[articleId];
      commit({
        ...current,
        articles: {
          ...current.articles,
          [articleId]: {
            read: !(prev?.read ?? false),
            saved: prev?.saved ?? false,
            updatedAt: new Date().toISOString(),
          },
        },
      });
    },
    [commit]
  );

  const toggleArticleSaved = useCallback(
    (articleId: string) => {
      const current = defaultProgressStore.load();
      const prev = current.articles[articleId];
      commit({
        ...current,
        articles: {
          ...current.articles,
          [articleId]: {
            read: prev?.read ?? false,
            saved: !(prev?.saved ?? false),
            updatedAt: new Date().toISOString(),
          },
        },
      });
    },
    [commit]
  );

  const exportJSON = useCallback(() => defaultProgressStore.exportJSON(), []);

  const importJSON = useCallback((raw: string) => {
    const imported = defaultProgressStore.importJSON(raw);
    cachedRaw = undefined;
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return imported;
  }, []);

  const resetProgress = useCallback(() => {
    defaultProgressStore.reset();
    cachedRaw = undefined;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return {
    snapshot: hydrated ? snapshot : createEmptySnapshot(),
    hydrated,
    setTopicStatus,
    toggleSubtopic,
    recordQuizAttempt,
    reviewFlashcard,
    toggleArticleRead,
    toggleArticleSaved,
    exportJSON,
    importJSON,
    resetProgress,
  };
}
