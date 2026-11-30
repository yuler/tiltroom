// Toolbar UI in ./WatchDemoToolbar.tsx; keyboard & pointer helpers in ./watchDemoInteraction.ts
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GyroController } from "@/components/GyroController";
import { LevelPickerPanel } from "@/components/LevelPickerPanel";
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
import { ALL_LEVELS, type Direction, LEVEL_CHAPTERS } from "@/game/levels";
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
import { loadStoredProgress, saveStoredProgress } from "@/game/storage";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export function InteractiveWatchDemo() {
  const { t } = useI18n();
  const initialProgress = useMemo(() => loadStoredProgress(), []);
  const [levelIdx, setLevelIdx] = useState(initialProgress.levelIdx);
  const spec = ALL_LEVELS[levelIdx];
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
  const [clearedIds, setClearedIds] = useState<number[]>(
    initialProgress.clearedIds,
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<number>(() => {
    const startSpec = ALL_LEVELS[initialProgress.levelIdx];
    return (
      LEVEL_CHAPTERS.find(
        (ch) => startSpec.id >= ch.startId && startSpec.id <= ch.endId,
      )?.id ?? LEVEL_CHAPTERS[0].id
    );
  });
  const [isFocused, setIsFocused] = useState(false);
  const [muted, setMuted] = useState(() => isSfxMuted());
  const [systemFullscreen, setSystemFullscreen] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [mobileGyroOpen, setMobileGyroOpen] = useState(false);

  useEffect(() => {
    saveStoredProgress({ levelIdx, clearedIds });
  }, [levelIdx, clearedIds]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const timersRef = useRef<number[]>([]);
  const aimRef = useRef<Direction | null>(null);
  const expanded = systemFullscreen || overlayOpen;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const flashBanner = useCallback((text: string, duration = 1500) => {
    setBanner(text);
    const id = window.setTimeout(() => setBanner(null), duration);
    timersRef.current.push(id);
  }, []);

  const loadLevel = useCallback(
    (index: number) => {
      clearTimers();
      const target = ALL_LEVELS[index];
      const next = parseLevel(target);
      setLevelIdx(index);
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
      if (nextChapter) setActiveChapterId(nextChapter.id);
    },
    [clearTimers],
  );

  useEffect(() => clearTimers, [clearTimers]);

  const focusStage = useCallback(() => {
    stageRef.current?.focus({ preventScroll: true });
  }, []);

  const applyAim = useCallback(
    (dir: Direction | null, vec: { x: number; y: number }) => {
      if (shouldPlayAimCue(aimRef.current, dir)) playSfx("aim");
      aimRef.current = dir;
      setAimDirection(dir);
      setTiltVector(vec);
    },
    [],
  );

  useEffect(() => {
    const onChange = () => {
      const active = document.fullscreenElement === stageRef.current;
      setSystemFullscreen(active);
      if (active) {
        focusStage();
      } else {
        setPickerOpen(false);
        setMobileGyroOpen(false);
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [focusStage]);

  useEffect(() => {
    if (!overlayOpen) return;
    focusStage();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (pickerOpen) {
        setPickerOpen(false);
        return;
      }
      setOverlayOpen(false);
      setMobileGyroOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [overlayOpen, pickerOpen, focusStage]);

  const toggleMuted = useCallback(() => {
    unlockSfx();
    setMuted((prev) => {
      const next = !prev;
      setSfxMuted(next);
      return next;
    });
  }, []);

  const enterExpanded = useCallback(() => {
    unlockSfx();
    focusStage();
    setPickerOpen(false);
    setMobileGyroOpen(false);
    const stage = stageRef.current;
    if (!stage || typeof stage.requestFullscreen !== "function") {
      setOverlayOpen(true);
      return;
    }
    void stage.requestFullscreen().catch(() => {
      setOverlayOpen(true);
    });
  }, [focusStage]);

  const exitExpanded = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
    setOverlayOpen(false);
    setPickerOpen(false);
    setMobileGyroOpen(false);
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

      setBusy(true);
      setBanner(null);
      setHistory((prev) => [...prev, gameState]);
      setMoves((m) => m + 1);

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
          setClearedIds((prev) =>
            prev.includes(spec.id) ? prev : [...prev, spec.id],
          );
          setBanner(
            levelIdx < ALL_LEVELS.length - 1
              ? t.demo.banners.cleared
              : t.demo.banners.allCleared(ALL_LEVELS.length),
          );
          if (levelIdx < ALL_LEVELS.length - 1) {
            const nextId = window.setTimeout(() => {
              loadLevel(levelIdx + 1);
            }, 950);
            timersRef.current.push(nextId);
          }
        } else {
          playSfx(cue);
        }
      }, outcome.frames.length * frameMs + 20);
      timersRef.current.push(finishId);
    },
    [busy, mode, parsed.level, gameState, spec.id, levelIdx, flashBanner, loadLevel, t],
  );

  useWatchStageKeyboard({
    enabled: isFocused,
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
      if (levelIdx < ALL_LEVELS.length - 1) loadLevel(levelIdx + 1);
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
          ? "fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-[#eceae4] p-3.5 sm:p-6"
          : cn(
              "rounded-[32px] border bg-white/90 p-4 backdrop-blur-md transition-[box-shadow,border-color] duration-200 sm:rounded-[36px] sm:p-9",
              isFocused
                ? "border-[#e7c27a] ring-4 ring-[#e7c27a]/22 shadow-[0_24px_70px_rgba(207,163,79,0.16)]"
                : "border-black/8 shadow-[0_24px_70px_rgba(0,0,0,0.07)]",
            ),
      )}
    >
      <WatchDemoToolbar
        spec={spec}
        levelIdx={levelIdx}
        totalLevels={ALL_LEVELS.length}
        clearedCount={clearedIds.length}
        pickerOpen={pickerOpen}
        muted={muted}
        expanded={expanded}
        mobileGyroOpen={mobileGyroOpen}
        onPrevLevel={() => loadLevel(Math.max(0, levelIdx - 1))}
        onNextLevel={() => loadLevel(Math.min(ALL_LEVELS.length - 1, levelIdx + 1))}
        onTogglePicker={() => setPickerOpen((v) => !v)}
        onToggleMuted={toggleMuted}
        onToggleMobileGyro={() => setMobileGyroOpen((v) => !v)}
        onToggleExpanded={expanded ? exitExpanded : enterExpanded}
      />

      {!expanded && pickerOpen && (
        <div className="shrink-0">
          <LevelPickerPanel
            levels={ALL_LEVELS}
            chapters={LEVEL_CHAPTERS}
            activeChapterId={activeChapterId}
            levelIdx={levelIdx}
            clearedIds={clearedIds}
            onSelectChapter={setActiveChapterId}
            onSelectLevel={loadLevel}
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
                levels={ALL_LEVELS}
                chapters={LEVEL_CHAPTERS}
                activeChapterId={activeChapterId}
                levelIdx={levelIdx}
                clearedIds={clearedIds}
                onSelectChapter={setActiveChapterId}
                onSelectLevel={loadLevel}
              />
            </div>
          </>
        )}

        {/* Main Stage: Authentic Apple Watch UI on left, Gyroscope Controller on right */}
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

          {/* Right Side: Tactile Gyroscope Controller */}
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
                    ? "border-[#e7c27a]/80 bg-[#fbf6ea] text-[#5c4418] shadow-[0_6px_18px_rgba(231,194,122,0.22)]"
                    : "border-border/80 bg-[#f5f5f7] text-muted-foreground hover:border-[#e7c27a]/45",
                )}
              >
                <div className="mb-1 flex items-center gap-2 font-semibold">
                  <span
                    className={cn(
                      "inline-block h-2 w-2 rounded-full transition-colors",
                      isFocused
                        ? "bg-[#cfa34f] shadow-[0_0_8px_rgba(207,163,79,0.9)]"
                        : "bg-black/20",
                    )}
                  />
                  <span className={isFocused ? "text-[#1d1d1f]" : "text-foreground"}>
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
    </div>
  );
}
