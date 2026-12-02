import { TOTAL_LEVEL_COUNT, WEB_FREE_LEVEL_COUNT } from "./levels";

const STORAGE_KEY = "tiltroom:web:progress:v1";

export interface StoredProgress {
  levelIdx: number;
  clearedIds: number[];
  bestMovesByLevelId: Record<number, number>;
}

export function computeHighestUnlockedIndex(
  clearedIds: readonly number[],
  playableCount: number,
): number {
  if (playableCount <= 0) return 0;
  let maxClearedId = 0;
  for (const id of clearedIds) {
    if (Number.isInteger(id) && id >= 1 && id <= TOTAL_LEVEL_COUNT && id > maxClearedId) {
      maxClearedId = id;
    }
  }
  return Math.min(playableCount - 1, maxClearedId);
}

export function isLevelIndexUnlocked(
  index: number,
  highestUnlockedIndex: number,
  playableCount: number,
): boolean {
  return (
    Number.isInteger(index) &&
    index >= 0 &&
    index < playableCount &&
    index <= highestUnlockedIndex
  );
}

export function clampLevelIndex(
  levelIdx: number,
  highestUnlockedIndex: number,
  playableCount: number,
): number {
  if (playableCount <= 0) return 0;
  const maxAllowed = Math.min(playableCount - 1, Math.max(0, highestUnlockedIndex));
  if (!Number.isInteger(levelIdx) || levelIdx < 0) return 0;
  return Math.min(levelIdx, maxAllowed);
}

export function recordLevelClear(
  progress: StoredProgress,
  levelId: number,
  moves: number,
): StoredProgress {
  const clearedIds = progress.clearedIds.includes(levelId)
    ? progress.clearedIds
    : [...progress.clearedIds, levelId].sort((a, b) => a - b);

  const prevBest = progress.bestMovesByLevelId[levelId];
  const validMoves = Number.isInteger(moves) && moves > 0 ? moves : prevBest;
  const bestMovesByLevelId =
    validMoves !== undefined
      ? {
          ...progress.bestMovesByLevelId,
          [levelId]: prevBest !== undefined ? Math.min(prevBest, validMoves) : validMoves,
        }
      : progress.bestMovesByLevelId;

  return {
    ...progress,
    clearedIds,
    bestMovesByLevelId,
  };
}

export function loadStoredProgress(
  playableCount = WEB_FREE_LEVEL_COUNT,
): StoredProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { levelIdx: 0, clearedIds: [], bestMovesByLevelId: {} };
    }
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;

    const bestMovesByLevelId: Record<number, number> = {};
    if (
      parsed.bestMovesByLevelId &&
      typeof parsed.bestMovesByLevelId === "object"
    ) {
      for (const [k, v] of Object.entries(parsed.bestMovesByLevelId)) {
        const id = Number(k);
        if (
          Number.isInteger(id) &&
          id >= 1 &&
          id <= TOTAL_LEVEL_COUNT &&
          typeof v === "number" &&
          Number.isInteger(v) &&
          v > 0
        ) {
          bestMovesByLevelId[id] = v;
        }
      }
    }

    const clearedSet = new Set<number>(
      Object.keys(bestMovesByLevelId).map(Number),
    );
    if (Array.isArray(parsed.clearedIds)) {
      for (const id of parsed.clearedIds) {
        if (
          typeof id === "number" &&
          Number.isInteger(id) &&
          id >= 1 &&
          id <= TOTAL_LEVEL_COUNT
        ) {
          clearedSet.add(id);
        }
      }
    }
    const clearedIds = [...clearedSet].sort((a, b) => a - b);

    const highestUnlocked = computeHighestUnlockedIndex(
      clearedIds,
      playableCount,
    );
    const rawIdx = typeof parsed.levelIdx === "number" ? parsed.levelIdx : 0;
    const levelIdx = clampLevelIndex(rawIdx, highestUnlocked, playableCount);

    return { levelIdx, clearedIds, bestMovesByLevelId };
  } catch {
    return { levelIdx: 0, clearedIds: [], bestMovesByLevelId: {} };
  }
}

export function saveStoredProgress(progress: StoredProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}
