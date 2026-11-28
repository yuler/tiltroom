export type Direction = "up" | "right" | "down" | "left";

export interface LevelSpec {
  id: number;
  name: string;
  par: number;
  grid: readonly string[];
  solution: readonly Direction[];
}

export interface LevelChapter {
  id: number;
  title: string;
  startId: number;
  endId: number;
}

export const DIRECTION_LABELS: Record<Direction, string> = {
  up: "上",
  right: "右",
  down: "下",
  left: "左",
};

export const DIRECTION_ARROWS: Record<Direction, string> = {
  up: "↑",
  right: "→",
  down: "↓",
  left: "←",
};

export const DIRECTION_VECTORS: Record<Direction, readonly [number, number]> = {
  up: [0, -1],
  right: [1, 0],
  down: [0, 1],
  left: [-1, 0],
};

// Generated from levels/chapters.json + levels/ch*.json via `bun scripts/sync-levels.ts`.
export { ALL_LEVELS, LEVEL_CHAPTERS } from "./levels.generated";
