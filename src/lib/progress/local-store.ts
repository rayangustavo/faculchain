import {
  createEmptySnapshot,
  UserProgressSnapshotSchema,
  type ProgressStore,
  type UserProgressSnapshot,
} from "./types";

const STORAGE_KEY = "faculchain:progress:v1";
const MAX_IMPORT_BYTES = 512 * 1024; // 512 KB guard against oversized imports

export class LocalProgressStore implements ProgressStore {
  private readonly key: string;

  constructor(key: string = STORAGE_KEY) {
    this.key = key;
  }

  load(): UserProgressSnapshot {
    if (typeof window === "undefined") {
      return createEmptySnapshot();
    }
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return createEmptySnapshot();
      const parsed = JSON.parse(raw);
      const validated = UserProgressSnapshotSchema.safeParse(parsed);
      return validated.success ? validated.data : createEmptySnapshot();
    } catch {
      return createEmptySnapshot();
    }
  }

  save(snapshot: UserProgressSnapshot): void {
    if (typeof window === "undefined") return;
    const next: UserProgressSnapshot = {
      ...snapshot,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(this.key, JSON.stringify(next));
  }

  reset(): UserProgressSnapshot {
    const empty = createEmptySnapshot();
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(this.key);
    }
    return empty;
  }

  exportJSON(): string {
    return JSON.stringify(this.load(), null, 2);
  }

  importJSON(raw: string): UserProgressSnapshot {
    if (raw.length > MAX_IMPORT_BYTES) {
      throw new Error("Import file exceeds maximum allowed size");
    }
    const parsed = JSON.parse(raw);
    const validated = UserProgressSnapshotSchema.parse(parsed);
    this.save(validated);
    return validated;
  }
}

export const defaultProgressStore = new LocalProgressStore();
