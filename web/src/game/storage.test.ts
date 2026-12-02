import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  clampLevelIndex,
  computeHighestUnlockedIndex,
  isLevelIndexUnlocked,
  loadStoredProgress,
  recordLevelClear,
  saveStoredProgress,
} from "./storage";

function installMemoryLocalStorage() {
  const memory = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
    removeItem: (key: string) => {
      memory.delete(key);
    },
    clear: () => {
      memory.clear();
    },
  };
  const existingWindow = (globalThis as { window?: { localStorage?: unknown } })
    .window;
  if (existingWindow) {
    Object.defineProperty(existingWindow, "localStorage", {
      value: localStorage,
      configurable: true,
    });
  } else {
    Object.defineProperty(globalThis, "window", {
      value: { localStorage },
      configurable: true,
    });
  }
}

function clearedUpTo(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i + 1);
}

describe("web level progression & storage helpers", () => {
  it("unlocks only level 1 initially and advances linearly on clear", () => {
    expect(computeHighestUnlockedIndex([], 20)).toBe(0);
    expect(computeHighestUnlockedIndex([1], 20)).toBe(1);
    expect(computeHighestUnlockedIndex([1, 2, 3], 20)).toBe(3);
  });

  it("caps highest unlocked index at playableCount - 1 for free web tier", () => {
    const first20 = clearedUpTo(20);
    expect(computeHighestUnlockedIndex(first20, 20)).toBe(19);
    // Once vault unlocks all 100 levels, clearing level 20 unlocks level 21 (index 20).
    expect(computeHighestUnlockedIndex(first20, 100)).toBe(20);
  });

  it("migrates legacy non-contiguous cleared progress by max cleared id", () => {
    expect(computeHighestUnlockedIndex([10], 20)).toBe(10);
    expect(computeHighestUnlockedIndex([50], 20)).toBe(19);
    expect(computeHighestUnlockedIndex([50], 100)).toBe(50);
  });

  it("enforces unlocked bounds and clamps out-of-range level indexes", () => {
    expect(isLevelIndexUnlocked(0, 0, 20)).toBe(true);
    expect(isLevelIndexUnlocked(1, 0, 20)).toBe(false);
    expect(isLevelIndexUnlocked(19, 19, 20)).toBe(true);
    expect(isLevelIndexUnlocked(20, 20, 20)).toBe(false);

    expect(clampLevelIndex(15, 2, 20)).toBe(2);
    expect(clampLevelIndex(50, 19, 20)).toBe(19);
    expect(clampLevelIndex(50, 50, 100)).toBe(50);
    expect(clampLevelIndex(-1, 5, 20)).toBe(0);
    expect(clampLevelIndex(1.5, 5, 20)).toBe(0);
    expect(clampLevelIndex(200, 99, 100)).toBe(99);
  });

  it("records best moves per level and keeps minimum on replay", () => {
    const s0 = { levelIdx: 0, clearedIds: [], bestMovesByLevelId: {} };
    const s1 = recordLevelClear(s0, 1, 5);
    expect(s1.clearedIds).toEqual([1]);
    expect(s1.bestMovesByLevelId).toEqual({ 1: 5 });

    const s2 = recordLevelClear(s1, 1, 7);
    expect(s2.bestMovesByLevelId).toEqual({ 1: 5 });

    const s3 = recordLevelClear(s2, 1, 3);
    expect(s3.bestMovesByLevelId).toEqual({ 1: 3 });
  });
});

describe("loadStoredProgress persist path", () => {
  beforeEach(() => {
    installMemoryLocalStorage();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("keeps a stored high current index on default load, not the free-tier clamp", () => {
    saveStoredProgress({
      levelIdx: 50,
      clearedIds: clearedUpTo(50),
      bestMovesByLevelId: { 50: 8 },
    });

    const loaded = loadStoredProgress();
    expect(loaded.levelIdx).toBe(50);
    expect(loaded.clearedIds).toContain(50);
    expect(loaded.bestMovesByLevelId[50]).toBe(8);

    // A display clamp against the free tier must not be written back.
    const displayIdx = clampLevelIndex(
      loaded.levelIdx,
      computeHighestUnlockedIndex(loaded.clearedIds, 20),
      20,
    );
    expect(displayIdx).toBe(19);
    saveStoredProgress(loaded);
    expect(loadStoredProgress().levelIdx).toBe(50);
  });

  it("restores the stored index once the full catalog is playable", () => {
    saveStoredProgress({
      levelIdx: 50,
      clearedIds: clearedUpTo(50),
      bestMovesByLevelId: {},
    });
    const persisted = loadStoredProgress();
    expect(
      clampLevelIndex(
        persisted.levelIdx,
        computeHighestUnlockedIndex(persisted.clearedIds, 20),
        20,
      ),
    ).toBe(19);
    expect(
      clampLevelIndex(
        persisted.levelIdx,
        computeHighestUnlockedIndex(persisted.clearedIds, 100),
        100,
      ),
    ).toBe(50);
  });

  it("still sanitizes invalid or locked indexes against the full catalog", () => {
    saveStoredProgress({
      levelIdx: 50,
      clearedIds: [1],
      bestMovesByLevelId: {},
    });
    expect(loadStoredProgress().levelIdx).toBe(1);

    saveStoredProgress({
      levelIdx: -3,
      clearedIds: [1, 2],
      bestMovesByLevelId: {},
    });
    expect(loadStoredProgress().levelIdx).toBe(0);

    saveStoredProgress({
      levelIdx: 1.5,
      clearedIds: clearedUpTo(50),
      bestMovesByLevelId: {},
    });
    expect(loadStoredProgress().levelIdx).toBe(0);

    saveStoredProgress({
      levelIdx: 200,
      clearedIds: clearedUpTo(100),
      bestMovesByLevelId: {},
    });
    expect(loadStoredProgress().levelIdx).toBe(99);

    saveStoredProgress({
      levelIdx: 50,
      clearedIds: [],
      bestMovesByLevelId: {},
    });
    expect(loadStoredProgress().levelIdx).toBe(0);
  });
});
