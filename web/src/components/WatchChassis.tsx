import { RotateCcw, Undo2 } from "lucide-react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";
import {
  DIRECTION_ARROWS,
  type Direction,
  type LevelSpec,
} from "@/game/levels";
import { BOARD_LOGICAL_H, BOARD_LOGICAL_W } from "@/game/renderer";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

/** Converts a canonical 352×432 watch coordinate into a proportional container-query length. */
const u = (px: number) => `calc(${px} * 100cqw / 352)`;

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
  const { locale, t } = useI18n();
  const watchCopy = t.demo.watch;

  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-center",
        expanded ? "min-h-0 flex-1 pr-[2%]" : "pr-2.5 sm:w-auto sm:pr-0",
      )}
      style={
        expanded
          ? { perspective: "1100px", containerType: "size" }
          : { perspective: "900px" }
      }
    >
      <div
        className={cn(
          "relative aspect-[352/432] transition-transform duration-200 ease-out",
          expanded
            ? "w-[min(94cqw,calc(96cqh*352/432))]"
            : "w-full max-w-[288px] sm:w-[352px] sm:max-w-none",
          buzz && "animate-watch-buzz",
        )}
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className="relative h-full w-full"
          style={{ containerType: "inline-size" }}
        >
          <div
            aria-hidden="true"
            style={{ bottom: u(-26), height: u(38), width: u(256) }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full bg-black/18 blur-2xl"
          />

          <div
            style={{ borderRadius: u(84), padding: u(16) }}
            className={cn(
              "relative h-full w-full bg-gradient-to-br from-[#e7e5e0] via-[#a7a39b] to-[#43403c] transition-shadow duration-200",
              isFocused
                ? "ring-2 ring-champagne-strong shadow-[0_32px_64px_rgba(227,200,142,0.32),inset_0_2px_1px_rgba(255,255,255,0.85),inset_0_-8px_18px_rgba(0,0,0,0.3)]"
                : "shadow-[0_32px_64px_rgba(0,0,0,0.28),inset_0_2px_1px_rgba(255,255,255,0.85),inset_0_-8px_18px_rgba(0,0,0,0.3)]",
            )}
          >
            <div
              style={{
                borderRadius: u(68),
                paddingLeft: u(14),
                paddingRight: u(14),
                paddingTop: u(16),
                paddingBottom: u(16),
                boxShadow: `inset 0 0 0 ${u(2.5)} #0b0a09`,
              }}
              className="relative flex h-full w-full flex-col overflow-hidden bg-[#14110e] select-none"
            >
              {/* Top Watch Header Bar */}
              <div
                style={{
                  paddingLeft: u(10),
                  paddingRight: u(10),
                  paddingBottom: u(7),
                  gap: u(8),
                }}
                className="flex items-center justify-between"
              >
                <button
                  type="button"
                  onClick={onTogglePicker}
                  aria-label={watchCopy.selectLevelAria}
                  style={{
                    height: u(30),
                    paddingLeft: u(12),
                    paddingRight: u(12),
                    gap: u(6),
                  }}
                  className="flex min-w-0 items-center rounded-full bg-white/12 transition-all hover:bg-white/20 active:scale-[0.97] cursor-pointer"
                >
                  <span
                    style={{ fontSize: u(14) }}
                    className="shrink-0 font-bold leading-none text-[#e7c27a]"
                  >
                    {spec.id}
                  </span>
                  <span
                    style={{ fontSize: u(13.5), maxWidth: u(132) }}
                    className="truncate font-medium leading-none text-white/92"
                  >
                    {spec.names[locale]}
                  </span>
                </button>

                <span
                  style={{ fontSize: u(13.5) }}
                  className={cn(
                    "shrink-0 font-mono font-semibold leading-none",
                    moves <= spec.par ? "text-[#e7c27a]" : "text-white/50",
                  )}
                >
                  {moves}/{spec.par}
                </span>
              </div>

              {/* Center Interactive Puzzle Board */}
              <div
                onPointerDown={onBoardPointerDown}
                onPointerUp={onBoardPointerUp}
                className="relative flex min-h-0 flex-1 items-center justify-center cursor-pointer touch-none"
              >
                <canvas
                  ref={canvasRef}
                  width={BOARD_LOGICAL_W}
                  height={BOARD_LOGICAL_H}
                  className="block h-full w-full object-contain"
                />

                {banner && (
                  <div
                    style={{
                      paddingLeft: u(15),
                      paddingRight: u(15),
                      paddingTop: u(6),
                      paddingBottom: u(6),
                      fontSize: u(13.5),
                    }}
                    className="pointer-events-none absolute rounded-full bg-[#e7c27a]/95 font-semibold leading-none text-[#1a140d] shadow-md"
                  >
                    {banner}
                  </div>
                )}
              </div>

              {/* Bottom Watch Controls Bar */}
              <div
                style={{
                  gap: u(7),
                  paddingLeft: u(10),
                  paddingRight: u(10),
                  paddingTop: u(7),
                }}
                className="flex items-center"
              >
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={busy || !canUndo}
                  aria-label={watchCopy.undoAria}
                  style={{ height: u(36), width: u(36) }}
                  className={cn(
                    "flex shrink-0 items-center justify-center rounded-full transition-all cursor-pointer",
                    canUndo
                      ? "bg-white/14 text-white hover:bg-white/22 active:scale-[0.96]"
                      : "bg-white/5 text-white/30 cursor-not-allowed",
                  )}
                >
                  <Undo2
                    style={{ height: u(16.5), width: u(16.5) }}
                    strokeWidth={2.25}
                  />
                </button>

                {mode === "dead" ? (
                  <button
                    type="button"
                    onClick={onUndo}
                    style={{ height: u(36), fontSize: u(13.5) }}
                    className="flex flex-1 items-center justify-center rounded-full bg-[#e7c27a] font-bold leading-none text-[#1a140d] transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    {watchCopy.undoLabel}
                  </button>
                ) : aimDirection && mode === "playing" ? (
                  <button
                    type="button"
                    onClick={() => onShutter(aimDirection)}
                    style={{ height: u(36), fontSize: u(13.5) }}
                    className="flex flex-1 items-center justify-center rounded-full bg-[#e7c27a] font-bold leading-none text-[#1a140d] transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    {DIRECTION_ARROWS[aimDirection]} {watchCopy.dropLabel}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onHint}
                    style={{ height: u(36), fontSize: u(12.5) }}
                    className="flex flex-1 items-center justify-center rounded-full bg-white/10 font-medium leading-none text-white/76 transition-colors hover:bg-white/16 cursor-pointer"
                  >
                    {watchCopy.idleLabel}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onRestart}
                  disabled={busy}
                  aria-label={watchCopy.restartAria}
                  style={{ height: u(36), width: u(36) }}
                  className="flex shrink-0 items-center justify-center rounded-full bg-white/14 text-white transition-all hover:bg-white/22 active:scale-[0.96] cursor-pointer"
                >
                  <RotateCcw
                    style={{ height: u(16.5), width: u(16.5) }}
                    strokeWidth={2.25}
                  />
                </button>
              </div>

              <div
                style={{ borderRadius: u(68) }}
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.07]"
              />
            </div>

            {/* Digital Crown */}
            <div
              aria-hidden="true"
              style={{
                right: u(-14),
                top: u(90),
                height: u(80),
                width: u(16),
                borderTopRightRadius: u(6),
                borderBottomRightRadius: u(6),
                background: `repeating-linear-gradient(to bottom, #f5f2ec 0 ${u(3)}, #8c877f ${u(3)} ${u(5)})`,
              }}
              className="absolute border border-black/20 shadow-[inset_-2px_0_3px_rgba(0,0,0,0.35),2px_4px_10px_rgba(0,0,0,0.2)]"
            />

            {/* Side Button */}
            <div
              aria-hidden="true"
              style={{
                right: u(-10),
                top: u(200),
                height: u(54),
                width: u(11),
                borderTopRightRadius: u(5),
                borderBottomRightRadius: u(5),
              }}
              className="absolute bg-gradient-to-b from-[#d8d3ca] to-[#746f68] shadow-[2px_3px_8px_rgba(0,0,0,0.2)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
