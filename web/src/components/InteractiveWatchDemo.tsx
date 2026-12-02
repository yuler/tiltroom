// Toolbar UI in ./WatchDemoToolbar.tsx; progression & vault in ./useLevelProgression.ts; fullscreen in ./useStageExpanded.ts; unlock dialog in ./UnlockMoreDialog.tsx; keyboard & pointer helpers in ./watchDemoInteraction.ts
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GyroController } from "@/components/GyroController";
import { LevelPickerPanel } from "@/components/LevelPickerPanel";
import { UnlockMoreDialog } from "@/components/UnlockMoreDialog";
import { useLevelProgression } from "@/components/useLevelProgression";
import { useStageExpanded } from "@/components/useStageExpanded";
import { WatchChassis } from "@/components/WatchChassis";
import { WatchDemoToolbar } from "@/components/WatchDemoToolbar";
import {
  shouldPlayAimCue,
  useWatchStageKeyboard,
} from "@/components/watchDemoInteraction";
import {
  type GameState,
  parseLevel,
  snapVectorToDirection,
  tiltDiscrete,
} from "@/game/engine";
import {
  type Direction,
  LEVEL_CHAPTERS,
  type LevelSpec,
  TOTAL_LEVEL_COUNT,
  WEB_FREE_LEVEL_COUNT,
} from "@/game/levels";
import {
  clampLevelIndex,
  computeHighestUnlockedIndex,
} from "@/game/storage";
import {
  BOARD_LOGICAL_H,
  BOARD_LOGICAL_W,
  computeBoardCanvasScale,
  drawWatchBoard,
} from "@/game/renderer";
import {
  cueForTilt,
  isSfxMuted,
  playSfx,
  setSfxMuted,
  unlockSfx,
} from "@/game/sfx";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export function InteractiveWatchDemo() {
  const { t } = useI18n();
  const prog = useLevelProgression();
  const { spec, levels, levelIdx } = prog;
  const parsed = useMemo(() => parseLevel(spec), [spec]);

  const [gameState, setGameState] = useState<GameState>(parsed.initialState);
  const [history, setHistory] = useState<GameState[]>([]);
  const [moves, setMoves] = useState(0);
  const [aimDirection, setAimDirection] = useState<Direction | null>(null);
  const [tiltVector, setTiltVector] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"playing" | "dead" | "won">("playing");
  const [buzz, setBuzz] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [unlockDialogOpen, setUnlockDialogOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [muted, setMuted] = useState(() => isSfxMuted());

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const timersRef = useRef<number[]>([]);
  const aimRef = useRef<Direction | null>(null);

  const focusStage = useCallback(() => {
    stageRef.current?.focus({ preventScroll: true });
  }, []);

  const {
    expanded,
    mobileGyroOpen,
    setMobileGyroOpen,
    enterExpanded,
    exitExpanded,
  } = useStageExpanded({
    stageRef,
    pickerOpen,
    setPickerOpen,
    focusStage,
    onEnter: unlockSfx,
  });

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const flashBanner = useCallback((text: string, duration = 1500) => {
    setBanner(text);
    const id = window.setTimeout(() => setBanner(null), duration);
    timersRef.current.push(id);
  }, []);

  const openUnlockDialog = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    setUnlockDialogOpen(true);
  }, []);

  const applyLoadedLevel = useCallback(
    (index: number, sourceLevels: readonly LevelSpec[]) => {
      const target = sourceLevels[index];
      if (!target) return;
      clearTimers();
      const next = parseLevel(target);
      prog.setLevelIdx(index);
      setGameState(next.initialState);
      setHistory([]);
      setMoves(0);
      setAimDirection(null);
      aimRef.current = null;
      setTiltVector({ x: 0, y: 0 });
      setBusy(false);
      setMode("playing");
      setBuzz(false);
      setBanner(null);
      setPickerOpen(false);
      const nextChapter = LEVEL_CHAPTERS.find(
        (ch) => target.id >= ch.startId && target.id <= ch.endId,
      );
      if (nextChapter) prog.setActiveChapterId(nextChapter.id);
    },
    [clearTimers, prog.setLevelIdx, prog.setActiveChapterId],
  );

  const loadLevel = useCallback(
    (index: number) => {
      if (!prog.isUnlocked(index)) return;
      applyLoadedLevel(index, levels);
    },
    [applyLoadedLevel, levels, prog.isUnlocked],
  );

  const handleUnlockWithPassword = useCallback(
    async (password: string): Promise<boolean> => {
      const nextLevels = await prog.unlockWithPassword(password);
      if (!nextLevels) return false;
      setUnlockDialogOpen(false);
      const restoredIdx = clampLevelIndex(
        prog.persistedLevelIdx,
        computeHighestUnlockedIndex(prog.clearedIds, nextLevels.length),
        nextLevels.length,
      );
      if (restoredIdx >= WEB_FREE_LEVEL_COUNT) {
        applyLoadedLevel(restoredIdx, nextLevels);
      } else if (
        levelIdx === WEB_FREE_LEVEL_COUNT - 1 &&
        prog.clearedIds.includes(WEB_FREE_LEVEL_COUNT)
      ) {
        applyLoadedLevel(WEB_FREE_LEVEL_COUNT, nextLevels);
      }
      return true;
    },
    [
      applyLoadedLevel,
      levelIdx,
      prog.clearedIds,
      prog.persistedLevelIdx,
      prog.unlockWithPassword,
    ],
  );

  useEffect(() => clearTimers, [clearTimers]);

  const appliedVaultRestoreRef = useRef(false);
  useEffect(() => {
    if (!prog.isVaultUnlocked || appliedVaultRestoreRef.current) return;
    if (levelIdx < WEB_FREE_LEVEL_COUNT) return;
    appliedVaultRestoreRef.current = true;
    applyLoadedLevel(levelIdx, levels);
  }, [applyLoadedLevel, levelIdx, levels, prog.isVaultUnlocked]);

  const applyAim = useCallback(
    (dir: Direction | null, vec: { x: number; y: number }) => {
      if (shouldPlayAimCue(aimRef.current, dir)) playSfx("aim");
      aimRef.current = dir;
      setAimDirection(dir);
      setTiltVector(vec);
    },
    [],
  );

  const toggleMuted = useCallback(() => {
    unlockSfx();
    setMuted((prev) => {
      const next = !prev;
      setSfxMuted(next);
      return next;
    });
  }, []);

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const scale = computeBoardCanvasScale(rect.width, rect.height, dpr);
    const targetW = Math.max(1, Math.round(BOARD_LOGICAL_W * scale));
    const targetH = Math.max(1, Math.round(BOARD_LOGICAL_H * scale));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawWatchBoard(ctx, {
      level: parsed.level,
      state: gameState,
      aimDirection,
      tiltIntensity: Math.min(1, Math.hypot(tiltVector.x, tiltVector.y)),
      fall: mode === "dead",
      logicalWidth: BOARD_LOGICAL_W,
      logicalHeight: BOARD_LOGICAL_H,
    });
  }, [parsed.level, gameState, aimDirection, tiltVector, mode]);

  useEffect(() => {
    drawBoard();
  }, [drawBoard]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      drawBoard();
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [drawBoard]);

  const handleUndo = useCallback(() => {
    if (busy || history.length === 0) return;
    clearTimers();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setGameState(prev);
    setMoves((m) => Math.max(0, m - 1));
    setMode("playing");
    setBuzz(false);
    setBanner(null);
    setAimDirection(null);
    aimRef.current = null;
    setTiltVector({ x: 0, y: 0 });
    playSfx("undo");
  }, [busy, history, clearTimers]);

  const executeShutter = useCallback(
    (dir: Direction) => {
      if (busy || mode !== "playing") return;

      const outcome = tiltDiscrete(parsed.level, gameState, dir);
      const cue = cueForTilt({
        moved: outcome.moved && outcome.frames.length > 0,
        dead: outcome.dead,
        win: outcome.win,
        collectedKey: !gameState.hasKey && outcome.state.hasKey,
      });
      setAimDirection(null);
      aimRef.current = null;
      setTiltVector({ x: 0, y: 0 });

      if (cue === "blocked") {
        playSfx("blocked");
        flashBanner(t.demo.banners.blocked, 900);
        return;
      }

      const nextMoves = moves + 1;
      setBusy(true);
      setBanner(null);
      setHistory((prev) => [...prev, gameState]);
      setMoves(nextMoves);

      const frameMs = 56;
      outcome.frames.forEach((frame, idx) => {
        const id = window.setTimeout(() => {
          setGameState({
            mx: frame.mx,
            my: frame.my,
            hasKey: frame.hasKey,
            crates: frame.crates,
          });
          if (frame.fall) setMode("dead");
        }, idx * frameMs);
        timersRef.current.push(id);
      });

      const finishId = window.setTimeout(() => {
        setBusy(false);
        if (outcome.dead) {
          setMode("dead");
          setBuzz(true);
          playSfx("fall");
          setBanner(t.demo.banners.fell);
          const unbuzz = window.setTimeout(() => setBuzz(false), 450);
          timersRef.current.push(unbuzz);
          return;
        }

        if (outcome.win) {
          setMode("won");
          playSfx("win");
          prog.markCleared(spec.id, nextMoves);

          const reachedFreeCap =
            !prog.isVaultUnlocked && spec.id === WEB_FREE_LEVEL_COUNT;
          if (reachedFreeCap) {
            setBanner(t.demo.banners.trialCleared(WEB_FREE_LEVEL_COUNT));
            const openId = window.setTimeout(() => {
              openUnlockDialog();
            }, 950);
            timersRef.current.push(openId);
          } else if (levelIdx < levels.length - 1) {
            setBanner(t.demo.banners.cleared);
            const nextId = window.setTimeout(() => {
              applyLoadedLevel(levelIdx + 1, levels);
            }, 950);
            timersRef.current.push(nextId);
          } else {
            setBanner(t.demo.banners.allCleared(levels.length));
          }
        } else {
          playSfx(cue);
        }
      }, outcome.frames.length * frameMs + 20);
      timersRef.current.push(finishId);
    },
    [
      busy,
      mode,
      parsed.level,
      gameState,
      moves,
      spec.id,
      levelIdx,
      levels,
      prog.isVaultUnlocked,
      prog.markCleared,
      flashBanner,
      openUnlockDialog,
      applyLoadedLevel,
      t,
    ],
  );

  useWatchStageKeyboard({
    enabled: isFocused && !unlockDialogOpen,
    busy,
    mode,
    aimDirection,
    onAim: applyAim,
    onUndo: handleUndo,
    onShutter: executeShutter,
  });

  const handleBoardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    stageRef.current?.focus({ preventScroll: true });
    if (busy) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleBoardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busy) return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;

    if (mode === "dead") {
      handleUndo();
      return;
    }

    if (mode === "won") {
      if (!prog.isVaultUnlocked && spec.id === WEB_FREE_LEVEL_COUNT) {
        openUnlockDialog();
      } else if (levelIdx < levels.length - 1) {
        applyLoadedLevel(levelIdx + 1, levels);
      }
      return;
    }

    if (start) {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const swipeDir = snapVectorToDirection(dx, dy, 24);
      if (swipeDir) {
        executeShutter(swipeDir);
        return;
      }
    }

    if (aimDirection) {
      executeShutter(aimDirection);
    } else {
      flashBanner(t.demo.banners.aimFirst, 1000);
    }
  };

  const rotateY = tiltVector.x * 16;
  const rotateX = -tiltVector.y * 16;

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onFocus={() => setIsFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onPointerDown={() => {
        unlockSfx();
        focusStage();
      }}
      className={cn(
        "relative outline-none",
        expanded
          ? "fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-background p-3.5 sm:p-6"
          : cn(
              "rounded-[32px] border bg-white/90 p-4 backdrop-blur-md transition-[box-shadow,border-color] duration-200 sm:rounded-[36px] sm:p-9",
              isFocused
                ? "border-champagne-strong ring-4 ring-champagne/60 shadow-[0_24px_70px_rgba(227,200,142,0.22)]"
                : "border-black/8 shadow-[0_24px_70px_rgba(0,0,0,0.07)]",
            ),
      )}
    >
      <WatchDemoToolbar
        spec={spec}
        levelIdx={levelIdx}
        playableTotal={levels.length}
        fullTotal={TOTAL_LEVEL_COUNT}
        isVaultUnlocked={prog.isVaultUnlocked}
        canGoNext={prog.canGoNext}
        clearedCount={prog.clearedPlayableCount}
        pickerOpen={pickerOpen}
        muted={muted}
        expanded={expanded}
        mobileGyroOpen={mobileGyroOpen}
        onPrevLevel={() => loadLevel(Math.max(0, levelIdx - 1))}
        onNextLevel={() => {
          if (prog.isAtFreeCapCleared) {
            openUnlockDialog();
          } else {
            loadLevel(levelIdx + 1);
          }
        }}
        onTogglePicker={() => setPickerOpen((v) => !v)}
        onToggleMuted={toggleMuted}
        onToggleMobileGyro={() => setMobileGyroOpen((v) => !v)}
        onToggleExpanded={expanded ? exitExpanded : enterExpanded}
      />

      {!expanded && pickerOpen && (
        <div className="shrink-0">
          <LevelPickerPanel
            levels={levels}
            chapters={LEVEL_CHAPTERS}
            activeChapterId={prog.activeChapterId}
            levelIdx={levelIdx}
            highestUnlockedIdx={prog.highestUnlockedIdx}
            clearedIds={prog.clearedIds}
            bestMovesByLevelId={prog.bestMovesByLevelId}
            isVaultUnlocked={prog.isVaultUnlocked}
            vaultEnabled={prog.vaultEnabled}
            onSelectChapter={prog.setActiveChapterId}
            onSelectLevel={loadLevel}
            onUnlockWithPassword={handleUnlockWithPassword}
          />
        </div>
      )}

      <div className={cn("relative", expanded && "flex min-h-0 flex-1 flex-col")}>
        {expanded && pickerOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setPickerOpen(false)}
              className="absolute inset-0 z-20 rounded-2xl bg-black/22 backdrop-blur-[2px]"
            />
            <div className="absolute inset-x-0 top-0 z-30 mx-auto max-h-full w-full max-w-3xl overflow-y-auto">
              <LevelPickerPanel
                className="mb-0 bg-white/96 shadow-2xl backdrop-blur-md"
                levels={levels}
                chapters={LEVEL_CHAPTERS}
                activeChapterId={prog.activeChapterId}
                levelIdx={levelIdx}
                highestUnlockedIdx={prog.highestUnlockedIdx}
                clearedIds={prog.clearedIds}
                bestMovesByLevelId={prog.bestMovesByLevelId}
                isVaultUnlocked={prog.isVaultUnlocked}
                vaultEnabled={prog.vaultEnabled}
                onSelectChapter={prog.setActiveChapterId}
                onSelectLevel={loadLevel}
                onUnlockWithPassword={handleUnlockWithPassword}
              />
            </div>
          </>
        )}

        <div
          className={cn(
            "flex flex-col items-center justify-center gap-8 sm:gap-9 lg:flex-row lg:items-center lg:gap-12",
            expanded &&
              "mx-auto min-h-0 w-full max-w-5xl flex-1 items-stretch gap-4 lg:items-stretch lg:gap-10",
          )}
        >
          <WatchChassis
            expanded={expanded}
            buzz={buzz}
            rotateX={rotateX}
            rotateY={rotateY}
            isFocused={isFocused}
            spec={spec}
            moves={moves}
            banner={banner}
            mode={mode}
            aimDirection={aimDirection}
            busy={busy}
            canUndo={history.length > 0}
            canvasRef={canvasRef}
            onTogglePicker={() => setPickerOpen((v) => !v)}
            onBoardPointerDown={handleBoardPointerDown}
            onBoardPointerUp={handleBoardPointerUp}
            onUndo={handleUndo}
            onShutter={executeShutter}
            onRestart={() => loadLevel(levelIdx)}
            onHint={() =>
              flashBanner(
                expanded
                  ? t.demo.banners.hintExpanded
                  : t.demo.banners.hintDefault,
                1200,
              )
            }
          />

          <div
            className={cn(
              "w-full max-w-[300px]",
              expanded &&
                "shrink-0 self-center lg:self-center max-lg:h-[192px] max-lg:overflow-hidden",
              expanded && !mobileGyroOpen && "max-lg:hidden",
            )}
          >
            <div
              className={cn(
                "flex flex-col items-center",
                expanded && "max-lg:origin-top max-lg:scale-[0.74]",
              )}
            >
              <GyroController
                aimDirection={aimDirection}
                disabled={busy || mode !== "playing"}
                compact={expanded}
                onAimChange={applyAim}
                onTrigger={executeShutter}
              />

              <button
                type="button"
                onClick={() => stageRef.current?.focus({ preventScroll: true })}
                className={cn(
                  "mt-5 w-full rounded-2xl border px-4 py-3.5 text-left text-xs leading-6 transition-all cursor-pointer",
                  expanded && "max-lg:hidden",
                  isFocused
                    ? "border-champagne-strong bg-champagne-soft text-champagne-ink shadow-[0_6px_18px_rgba(227,200,142,0.25)]"
                    : "border-border/80 bg-background text-muted-foreground hover:border-champagne-strong/60",
                )}
              >
                <div className="mb-1 flex items-center gap-2 font-semibold">
                  <span
                    className={cn(
                      "inline-block h-2 w-2 rounded-full transition-colors",
                      isFocused
                        ? "bg-champagne-strong shadow-[0_0_8px_rgba(227,200,142,0.95)]"
                        : "bg-black/20",
                    )}
                  />
                  <span className={isFocused ? "text-graphite" : "text-foreground"}>
                    {isFocused
                      ? t.demo.keyboardCard.focusedTitle
                      : t.demo.keyboardCard.unfocusedTitle}
                  </span>
                </div>
                <p>{t.demo.keyboardCard.body}</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      <UnlockMoreDialog
        open={unlockDialogOpen}
        vaultEnabled={prog.vaultEnabled}
        onOpenChange={setUnlockDialogOpen}
        onUnlockWithPassword={handleUnlockWithPassword}
      />
    </div>
  );
}
