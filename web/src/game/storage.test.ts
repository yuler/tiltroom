import { describe, expect, it } from "vitest";
import {
  clampLevelIndex,
  computeHighestUnlockedIndex,
  isLevelIndexUnlocked,
  recordLevelClear,
} from "./storage";

describe("web level progression & storage helpers", () => {
  it("unlocks only level 1 initially and advances linearly on clear", () => {
    expect(computeHighestUnlockedIndex([], 20)).toBe(0);
    expect(computeHighestUnlockedIndex([1], 20)).toBe(1);
    expect(computeHighestUnlockedIndex([1, 2, 3], 20)).toBe(3);
  });

  it("caps highest unlocked index at playableCount - 1 for free web tier", () => {
    const first20 = Array.from({ length: 20 }, (_, i) => i + 1);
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
    expect(clampLevelIndex(-1, 5, 20)).toBe(0);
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
