import { useEffect } from "react";
import type { Direction } from "@/game/levels";

export function shouldPlayAimCue(
  previous: Direction | null,
  next: Direction | null,
): boolean {
  return next !== null && next !== previous;
}

export type PointerReleaseOutcome =
  | { action: "trigger"; dir: Direction }
  | { action: "reset" };

export function resolvePointerRelease(
  drag: { moved: boolean; snapped: Direction | null },
  aimDirection: Direction | null,
  canceled: boolean,
): PointerReleaseOutcome {
  if (canceled) {
    return { action: "reset" };
  }
  if (drag.moved && drag.snapped) {
    return { action: "trigger", dir: drag.snapped };
  }
  if (!drag.moved && aimDirection) {
    return { action: "trigger", dir: aimDirection };
  }
  return { action: "reset" };
}

interface KeyTargetLike {
  tagName?: string;
  closest?: (selector: string) => unknown;
}

export function shouldInterceptActivationKey(
  target: EventTarget | KeyTargetLike | null,
): boolean {
  if (!target || typeof target !== "object") {
    return true;
  }
  const el = target as KeyTargetLike;
  if (el.tagName && ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) {
    return false;
  }
  if (typeof el.closest === "function" && el.closest("button, a")) {
    return false;
  }
  return true;
}

const KEY_DIRECTION_MAP: Record<string, Direction> = {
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

const AIM_VECTORS: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: -0.8 },
  right: { x: 0.8, y: 0 },
  down: { x: 0, y: 0.8 },
  left: { x: -0.8, y: 0 },
};

export function useWatchStageKeyboard({
  enabled,
  busy,
  mode,
  aimDirection,
  onAim,
  onUndo,
  onShutter,
}: {
  enabled: boolean;
  busy: boolean;
  mode: "playing" | "dead" | "won";
  aimDirection: Direction | null;
  onAim: (dir: Direction, vec: { x: number; y: number }) => void;
  onUndo: () => void;
  onShutter: (dir: Direction) => void;
}) {
  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }

      const mapped = KEY_DIRECTION_MAP[e.key];
      if (mapped) {
        e.preventDefault();
        if (busy || mode !== "playing") return;
        onAim(mapped, AIM_VECTORS[mapped]);
        return;
      }

      if ((e.key === " " || e.key === "Enter") && !busy) {
        if (!shouldInterceptActivationKey(e.target)) {
          return;
        }
        if (mode === "dead") {
          e.preventDefault();
          onUndo();
        } else if (aimDirection && mode === "playing") {
          e.preventDefault();
          onShutter(aimDirection);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, aimDirection, busy, mode, onAim, onUndo, onShutter]);
}
