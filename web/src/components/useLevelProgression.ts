import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FREE_LEVELS,
  LEVEL_CHAPTERS,
  type LevelSpec,
  WEB_FREE_LEVEL_COUNT,
} from "@/game/levels";
import {
  clampLevelIndex,
  computeHighestUnlockedIndex,
  isLevelIndexUnlocked,
  loadStoredProgress,
  recordLevelClear,
  saveStoredProgress,
} from "@/game/storage";
import {
  decryptVaultWithPassword,
  isVaultEnabled,
  loadCachedVaultLevels,
  saveCachedVaultKey,
} from "@/game/vault";

function chapterIdForLevelId(levelId: number): number {
  return (
    LEVEL_CHAPTERS.find(
      (ch) => levelId >= ch.startId && levelId <= ch.endId,
    )?.id ?? LEVEL_CHAPTERS[0].id
  );
}

export function useLevelProgression() {
  const initialProgress = useMemo(() => loadStoredProgress(), []);
  const [extraLevels, setExtraLevels] = useState<readonly LevelSpec[] | null>(
    null,
  );
  const levels = useMemo(
    () => (extraLevels ? [...FREE_LEVELS, ...extraLevels] : FREE_LEVELS),
    [extraLevels],
  );
  const isVaultUnlocked = extraLevels !== null;
  const vaultEnabled = isVaultEnabled();

  const [savedLevelIdx, setSavedLevelIdx] = useState(initialProgress.levelIdx);
  const [clearedIds, setClearedIds] = useState<number[]>(
    initialProgress.clearedIds,
  );
  const [bestMovesByLevelId, setBestMovesByLevelId] = useState<
    Record<number, number>
  >(initialProgress.bestMovesByLevelId);

  const highestUnlockedIdx = useMemo(
    () => computeHighestUnlockedIndex(clearedIds, levels.length),
    [clearedIds, levels.length],
  );
  const levelIdx = clampLevelIndex(
    savedLevelIdx,
    highestUnlockedIdx,
    levels.length,
  );

  const [activeChapterId, setActiveChapterId] = useState<number>(() => {
    const startSpec = FREE_LEVELS[levelIdx] ?? FREE_LEVELS[0];
    return chapterIdForLevelId(startSpec.id);
  });

  const clearedPlayableCount = useMemo(
    () => clearedIds.filter((id) => id <= levels.length).length,
    [clearedIds, levels.length],
  );
  const isAtFreeCapCleared =
    !isVaultUnlocked &&
    levelIdx === WEB_FREE_LEVEL_COUNT - 1 &&
    clearedIds.includes(WEB_FREE_LEVEL_COUNT);
  const canGoNext = levelIdx < highestUnlockedIdx || isAtFreeCapCleared;

  const vaultChapterSyncedRef = useRef(false);
  useEffect(() => {
    if (!isVaultUnlocked || vaultChapterSyncedRef.current) return;
    vaultChapterSyncedRef.current = true;
    const startSpec = levels[levelIdx] ?? levels[0];
    if (startSpec) setActiveChapterId(chapterIdForLevelId(startSpec.id));
  }, [isVaultUnlocked, levelIdx, levels]);

  useEffect(() => {
    let active = true;
    void loadCachedVaultLevels().then((cached) => {
      if (!active || !cached) return;
      setExtraLevels(cached);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveStoredProgress({
      levelIdx: savedLevelIdx,
      clearedIds,
      bestMovesByLevelId,
    });
  }, [savedLevelIdx, clearedIds, bestMovesByLevelId]);

  const isUnlocked = useCallback(
    (index: number) =>
      isLevelIndexUnlocked(index, highestUnlockedIdx, levels.length),
    [highestUnlockedIdx, levels.length],
  );

  const markCleared = useCallback(
    (levelId: number, moves: number) => {
      const updated = recordLevelClear(
        { levelIdx: savedLevelIdx, clearedIds, bestMovesByLevelId },
        levelId,
        moves,
      );
      setClearedIds(updated.clearedIds);
      setBestMovesByLevelId(updated.bestMovesByLevelId);
    },
    [savedLevelIdx, clearedIds, bestMovesByLevelId],
  );

  const unlockWithPassword = useCallback(
    async (password: string): Promise<readonly LevelSpec[] | null> => {
      const res = await decryptVaultWithPassword(password);
      if (!res.ok) return null;
      saveCachedVaultKey(res.salt, res.rawKeyBase64);
      setExtraLevels(res.levels);
      return [...FREE_LEVELS, ...res.levels];
    },
    [],
  );

  return {
    levels,
    spec: levels[levelIdx] ?? levels[0],
    levelIdx,
    setLevelIdx: setSavedLevelIdx,
    persistedLevelIdx: savedLevelIdx,
    clearedIds,
    bestMovesByLevelId,
    activeChapterId,
    setActiveChapterId,
    highestUnlockedIdx,
    clearedPlayableCount,
    isVaultUnlocked,
    vaultEnabled,
    isAtFreeCapCleared,
    canGoNext,
    isUnlocked,
    markCleared,
    unlockWithPassword,
  };
}
