export type Direction = "up" | "right" | "down" | "left";

export interface LocalizedText {
  readonly en: string;
  readonly zh: string;
  readonly ja: string;
}

export interface LevelSpec {
  id: number;
  name: string;
  names: LocalizedText;
  par: number;
  grid: readonly string[];
  solution: readonly Direction[];
}

export interface LevelChapter {
  id: number;
  title: string;
  titles: LocalizedText;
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
export {
  FREE_LEVELS,
  LEVEL_CHAPTERS,
  TOTAL_LEVEL_COUNT,
  WEB_FREE_LEVEL_COUNT,
} from "./levels.generated";
