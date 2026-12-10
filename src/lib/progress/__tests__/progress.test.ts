import { describe, expect, it } from "vitest";
import { isCardDue, reviewCardSM2 } from "../sm2";
import { LocalProgressStore } from "../local-store";

describe("SM-2 spaced repetition algorithm", () => {
  it("schedules 1 day on first good review and 6 days on second", () => {
    const t0 = new Date("2026-01-01T12:00:00.000Z");
    const first = reviewCardSM2(undefined, "good", t0);
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);

    const t1 = new Date("2026-01-02T12:00:00.000Z");
    const second = reviewCardSM2(first, "good", t1);
    expect(second.repetitions).toBe(2);
    expect(second.intervalDays).toBe(6);

    const t2 = new Date("2026-01-08T12:00:00.000Z");
    const third = reviewCardSM2(second, "good", t2);
    expect(third.repetitions).toBe(3);
    expect(third.intervalDays).toBeGreaterThan(6);
  });

  it("resets repetitions when rated again and never drops easeFactor below 1.3", () => {
    const t0 = new Date("2026-01-01T12:00:00.000Z");
    let state = reviewCardSM2(undefined, "good", t0);
    state = reviewCardSM2(state, "good", t0);
    for (let i = 0; i < 10; i++) {
      state = reviewCardSM2(state, "again", t0);
    }
    expect(state.repetitions).toBe(0);
    expect(state.intervalDays).toBe(1);
    expect(state.easeFactor).toBeGreaterThanOrEqual(1.3);
  });

  it("checks due status accurately", () => {
    const t0 = new Date("2026-01-01T12:00:00.000Z");
    const state = reviewCardSM2(undefined, "good", t0);
    expect(isCardDue(state, new Date("2026-01-01T18:00:00.000Z"))).toBe(false);
    expect(isCardDue(state, new Date("2026-01-02T13:00:00.000Z"))).toBe(true);
  });
});

describe("LocalProgressStore", () => {
  it("exports, resets, and imports JSON snapshots", () => {
    const store = new LocalProgressStore("test:progress:v1");
    store.reset();

    const initial = store.load();
    initial.topics["btc-utxo"] = {
      status: "completed",
      completedSubtopics: ["UTXO vs Account"],
      updatedAt: new Date().toISOString(),
    };
    store.save(initial);

    const exported = store.exportJSON();
    store.reset();
    expect(store.load().topics["btc-utxo"]).toBeUndefined();

    const imported = store.importJSON(exported);
    expect(imported.topics["btc-utxo"]?.status).toBe("completed");
  });

  it("rejects malformed JSON on import", () => {
    const store = new LocalProgressStore("test:progress:v2");
    expect(() => store.importJSON('{"version": 999}')).toThrow();
  });

  it("persists article read/saved state and imports legacy v1 snapshots without articles", () => {
    const store = new LocalProgressStore("test:progress:articles");
    store.reset();

    const snapshot = store.load();
    snapshot.articles["robinson-dark-forest"] = {
      read: true,
      saved: true,
      updatedAt: new Date().toISOString(),
    };
    store.save(snapshot);

    const exported = store.exportJSON();
    store.reset();
    const reimported = store.importJSON(exported);
    expect(reimported.articles["robinson-dark-forest"]?.read).toBe(true);
    expect(reimported.articles["robinson-dark-forest"]?.saved).toBe(true);

    const legacyJson = JSON.stringify({
      version: 1,
      updatedAt: new Date().toISOString(),
      topics: {},
      quizzes: {},
      flashcards: {},
    });
    const importedLegacy = store.importJSON(legacyJson);
    expect(importedLegacy.articles).toEqual({});
  });
});
