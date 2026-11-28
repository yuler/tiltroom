import {
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GyroController } from "@/components/GyroController";
import { LevelPickerPanel } from "@/components/LevelPickerPanel";
import { WatchChassis } from "@/components/WatchChassis";
import { shouldInterceptActivationKey, shouldPlayAimCue } from "@/components/watchDemoInteraction";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  type GameState,
  parseLevel,
  snapVectorToDirection,
  tiltDiscrete,
} from "@/game/engine";
import { ALL_LEVELS, LEVEL_CHAPTERS, type Direction } from "@/game/levels";
import { drawWatchBoard } from "@/game/renderer";
import { cueForTilt, isSfxMuted, playSfx, setSfxMuted, unlockSfx } from "@/game/sfx";
import { loadStoredProgress, saveStoredProgress } from "@/game/storage";
import { cn } from "@/lib/utils";


export function InteractiveWatchDemo() {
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
  const [clearedIds, setClearedIds] = useState<number[]>(initialProgress.clearedIds);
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

  const applyAim = useCallback((dir: Direction | null, vec: { x: number; y: number }) => {
    if (shouldPlayAimCue(aimRef.current, dir)) playSfx("aim");
    aimRef.current = dir;
    setAimDirection(dir);
    setTiltVector(vec);
  }, []);

  useEffect(() => {
    const onChange = () => {
      const active = document.fullscreenElement === stageRef.current;
      setSystemFullscreen(active);
      if (active) focusStage();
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
      setOverlayOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [overlayOpen, focusStage]);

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
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawWatchBoard(ctx, {
      level: parsed.level,
      state: gameState,
      aimDirection,
      tiltIntensity: Math.min(1, Math.hypot(tiltVector.x, tiltVector.y)),
      fall: mode === "dead",
    });
  }, [parsed.level, gameState, aimDirection, tiltVector, mode]);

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
        flashBanner("被挡住了", 900);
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
          setBanner("掉进洞了");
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
              ? "过关！"
              : `全部 ${ALL_LEVELS.length} 关通关！`,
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
    [busy, mode, parsed.level, gameState, spec.id, levelIdx, flashBanner, loadLevel],
  );

  // Keyboard support when stage is focused (Arrow keys / WASD to aim, Space/Enter to trigger)
  useEffect(() => {
    if (!isFocused) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }

      const keyMap: Record<string, Direction> = {
        ArrowUp: "up",
        w: "up",
        W: "up",
        ArrowRight: "right",
        d: "right",
        D: "right",
        ArrowDown: "down",
        s: "down",
        S: "down",
        ArrowLeft: "left",
        a: "left",
        A: "left",
      };

      const mapped = keyMap[e.key];
      if (mapped) {
        e.preventDefault();
        if (busy || mode !== "playing") return;
        const vec: Record<Direction, { x: number; y: number }> = {
          up: { x: 0, y: -0.8 },
          right: { x: 0.8, y: 0 },
          down: { x: 0, y: 0.8 },
          left: { x: -0.8, y: 0 },
        };
        applyAim(mapped, vec[mapped]);
        return;
      }

      if ((e.key === " " || e.key === "Enter") && !busy) {
        if (!shouldInterceptActivationKey(e.target)) {
          return;
        }
        if (mode === "dead") {
          e.preventDefault();
          handleUndo();
        } else if (aimDirection && mode === "playing") {
          e.preventDefault();
          executeShutter(aimDirection);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFocused, aimDirection, busy, mode, executeShutter, handleUndo, applyAim]);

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
      flashBanner("先倾腕瞄准", 1000);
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
        "relative rounded-[36px] border bg-white/90 p-6 backdrop-blur-md transition-all duration-200 outline-none sm:p-9",
        expanded && "fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden rounded-none bg-[#e7e5e0] p-4 shadow-none ring-0 sm:p-6",
        !expanded &&
          (isFocused
            ? "border-[#e7c27a] ring-4 ring-[#e7c27a]/22 shadow-[0_24px_70px_rgba(207,163,79,0.16)]"
            : "border-black/8 shadow-[0_24px_70px_rgba(0,0,0,0.07)]"),
      )}
    >
      <div className={cn("mb-7 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-5", expanded && "mb-4")}>
        <div className="flex items-center gap-2.5">
          <Badge variant="gold">实机同款 {ALL_LEVELS.length} 关</Badge>
          <span className="text-sm font-semibold text-foreground">
            第 {spec.id} / {ALL_LEVELS.length} 关 · {spec.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadLevel(Math.max(0, levelIdx - 1))}
            disabled={levelIdx === 0}
            aria-label="上一关"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={pickerOpen ? "dark" : "outline"}
            size="sm"
            onClick={() => setPickerOpen((v) => !v)}
          >
            <Grid2x2 className="h-3.5 w-3.5" />
            <span>
              全部 {ALL_LEVELS.length} 关 ({clearedIds.length}/{ALL_LEVELS.length})
            </span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadLevel(Math.min(ALL_LEVELS.length - 1, levelIdx + 1))}
            disabled={levelIdx === ALL_LEVELS.length - 1}
            aria-label="下一关"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={muted ? "outline" : "dark"}
            size="sm"
            onClick={toggleMuted}
            aria-label={muted ? "打开声音" : "关闭声音"}
            aria-pressed={!muted}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={expanded ? exitExpanded : enterExpanded}
            aria-label={expanded ? "退出全屏" : "全屏游玩"}
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span>{expanded ? "退出" : "全屏游玩"}</span>
          </Button>
        </div>
      </div>

      {/* Collapsible Chapter-Tabbed 100-level Grid Picker */}
      {pickerOpen && (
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

      {/* Main Stage: Authentic Apple Watch UI on left, Gyroscope Controller on right */}
      <div className={cn(
        "flex flex-col items-center justify-center gap-9 lg:flex-row lg:items-center lg:gap-12",
        expanded && "min-h-0 flex-1 items-stretch gap-6 lg:items-stretch lg:gap-10",
      )}>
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
          onHint={() => flashBanner("拖动右侧陀螺或直接滑动表盘", 1200)}
        />

        {/* Right Side: Tactile Gyroscope Controller */}
        <div className={cn(
          "w-full max-w-[300px]",
          expanded && "shrink-0 lg:self-center max-lg:h-[210px] max-lg:overflow-hidden",
        )}>
          <div className={cn("flex flex-col items-center", expanded && "max-lg:origin-top max-lg:scale-[0.7]")}>
          <GyroController
            aimDirection={aimDirection}
            disabled={busy || mode !== "playing"}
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
                {isFocused ? "已聚焦 · 操控已激活" : "点击表盘聚焦 · 启用键盘操控"}
              </span>
            </div>
            <p>
              聚焦时可直接在表盘上滑动（Swipe）操作，也支持键盘 ↑ ↓ ← → 方向键瞄准、空格键落下。
            </p>
          </button>
          </div>
        </div>
      </div>
    </div>
  );
}
