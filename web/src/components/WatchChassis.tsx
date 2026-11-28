import { RotateCcw, Undo2 } from "lucide-react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";
import { DIRECTION_ARROWS, type Direction, type LevelSpec } from "@/game/levels";
import { cn } from "@/lib/utils";

const BOARD_W = 420;
const BOARD_H = 384;

export function WatchChassis({
  expanded,
  buzz,
  rotateX,
  rotateY,
  isFocused,
  spec,
  moves,
  banner,
  mode,
  aimDirection,
  busy,
  canUndo,
  canvasRef,
  onTogglePicker,
  onBoardPointerDown,
  onBoardPointerUp,
  onUndo,
  onShutter,
  onRestart,
  onHint,
}: {
  expanded: boolean;
  buzz: boolean;
  rotateX: number;
  rotateY: number;
  isFocused: boolean;
  spec: LevelSpec;
  moves: number;
  banner: string | null;
  mode: "playing" | "dead" | "won";
  aimDirection: Direction | null;
  busy: boolean;
  canUndo: boolean;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onTogglePicker: () => void;
  onBoardPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onBoardPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onUndo: () => void;
  onShutter: (dir: Direction) => void;
  onRestart: () => void;
  onHint: () => void;
}) {
  return (
    <div
      className={cn("relative flex items-center justify-center", expanded && "min-h-0 w-full flex-1")}
      style={expanded ? { perspective: "1100px", containerType: "size" } : { perspective: "900px" }}
    >
      <div className="pointer-events-none absolute -bottom-7 h-10 w-64 rounded-full bg-black/18 blur-2xl" />

      <div className={cn(!expanded && "contents", expanded && "aspect-[352/432] h-[min(100cqh,calc(100cqw*432/352))]")}>
        <div
          className={cn(
            "relative transition-transform duration-200 ease-out",
            expanded && "h-full w-full",
            buzz && "animate-watch-buzz",
          )}
          style={{
            transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            className={cn(
              expanded
                ? "relative h-full w-full rounded-[24%] bg-gradient-to-br from-[#e7e5e0] via-[#a7a39b] to-[#43403c] p-[4.4%] transition-shadow duration-200"
                : "relative h-[404px] w-[328px] rounded-[78px] bg-gradient-to-br from-[#e7e5e0] via-[#a7a39b] to-[#43403c] p-[15px] transition-shadow duration-200 sm:h-[432px] sm:w-[352px] sm:rounded-[84px] sm:p-[17px]",
              isFocused
                ? "ring-2 ring-[#e7c27a]/80 shadow-[0_32px_64px_rgba(207,163,79,0.28),inset_0_2px_1px_rgba(255,255,255,0.85),inset_0_-8px_18px_rgba(0,0,0,0.3)]"
                : "shadow-[0_32px_64px_rgba(0,0,0,0.28),inset_0_2px_1px_rgba(255,255,255,0.85),inset_0_-8px_18px_rgba(0,0,0,0.3)]",
            )}
          >
            <div
              className={cn(
                "relative flex h-full w-full flex-col overflow-hidden bg-[#14110e] shadow-[inset_0_0_0_2.5px_#0b0a09] select-none",
                expanded
                  ? "rounded-[20%] px-[3.5%] pt-[3.5%] pb-[3.2%]"
                  : "rounded-[62px] px-3 pt-4 pb-4 sm:rounded-[66px] sm:px-3.5 sm:pt-4.5 sm:pb-4.5",
              )}
            >
              <div className="flex items-center justify-between px-2 pb-1.5">
                <button
                  type="button"
                  onClick={onTogglePicker}
                  className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 transition-colors hover:bg-white/15 cursor-pointer"
                >
                  <span className="text-xs font-bold text-[#e7c27a]">{spec.id}</span>
                  <span className="max-w-[110px] truncate text-[12px] font-medium text-white/90">
                    {spec.name}
                  </span>
                </button>

                <span
                  className={cn(
                    "font-mono text-xs font-semibold",
                    moves <= spec.par ? "text-[#e7c27a]" : "text-white/50",
                  )}
                >
                  {moves}/{spec.par}
                </span>
              </div>

              <div
                onPointerDown={onBoardPointerDown}
                onPointerUp={onBoardPointerUp}
                className="relative flex flex-1 items-center justify-center cursor-pointer touch-none"
              >
                <canvas
                  ref={canvasRef}
                  width={BOARD_W}
                  height={BOARD_H}
                  className="block h-full w-full object-contain"
                />

                {banner && (
                  <div className="pointer-events-none absolute rounded-full bg-[#e7c27a]/95 px-3.5 py-1 text-xs font-semibold text-[#1a140d] shadow-md">
                    {banner}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 px-2 pt-1.5">
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={busy || !canUndo}
                  aria-label="退一步"
                  className={cn(
                    "flex h-8 w-10 items-center justify-center rounded-full transition-colors cursor-pointer",
                    canUndo
                      ? "bg-white/14 text-white hover:bg-white/22"
                      : "bg-white/5 text-white/30 cursor-not-allowed",
                  )}
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>

                {mode === "dead" ? (
                  <button
                    type="button"
                    onClick={onUndo}
                    className="flex h-8 flex-1 items-center justify-center rounded-full bg-[#e7c27a] text-xs font-bold text-[#1a140d] transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    退一步
                  </button>
                ) : aimDirection && mode === "playing" ? (
                  <button
                    type="button"
                    onClick={() => onShutter(aimDirection)}
                    className="flex h-8 flex-1 items-center justify-center rounded-full bg-[#e7c27a] text-xs font-bold text-[#1a140d] transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    {DIRECTION_ARROWS[aimDirection]} 落下
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onHint}
                    className="flex h-8 flex-1 items-center justify-center rounded-full bg-white/8 text-[11px] font-medium text-white/72 transition-colors hover:bg-white/14 cursor-pointer"
                  >
                    倾腕/滑动
                  </button>
                )}

                <button
                  type="button"
                  onClick={onRestart}
                  disabled={busy}
                  aria-label="重来"
                  className="flex h-8 w-10 items-center justify-center rounded-full bg-white/14 text-white transition-colors hover:bg-white/22 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                className={cn(
                  "pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.07]",
                  expanded ? "rounded-[20%]" : "rounded-[62px] sm:rounded-[66px]",
                )}
              />
            </div>

            <div
              aria-hidden="true"
              className={cn(
                "absolute rounded-r-[6px] border border-black/20 shadow-[inset_-2px_0_3px_rgba(0,0,0,0.35),2px_4px_10px_rgba(0,0,0,0.2)]",
                expanded
                  ? "top-[21%] -right-[4%] h-[18.5%] w-[4.6%]"
                  : "-right-[14px] top-[90px] h-[80px] w-[16px]",
              )}
              style={{
                background: "repeating-linear-gradient(to bottom, #f5f2ec 0 3px, #8c877f 3px 5px)",
              }}
            />

            <div
              aria-hidden="true"
              className={cn(
                "absolute rounded-r-[5px] bg-gradient-to-b from-[#d8d3ca] to-[#746f68] shadow-[2px_3px_8px_rgba(0,0,0,0.2)]",
                expanded
                  ? "top-[46%] -right-[2.8%] h-[12.5%] w-[3.1%]"
                  : "-right-[10px] top-[200px] h-[54px] w-[11px]",
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
