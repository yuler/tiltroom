import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

type Direction = "up" | "right" | "down" | "left";

interface LocalizedText {
  en: string;
  zh: string;
  ja: string;
}

interface ChapterMeta {
  id: number;
  title: string;
  titles: LocalizedText;
  file: string;
  startId: number;
  endId: number;
}

interface LevelEntry {
  id: number;
  name: string;
  names: LocalizedText;
  par: number;
  grid: string[];
  solution: Direction[];
}

const ROOT = resolve(import.meta.dir, "..");
const LEVELS_DIR = resolve(ROOT, "levels");

const DIR_VECTORS: Record<Direction, readonly [number, number]> = {
  up: [0, -1],
  right: [1, 0],
  down: [0, 1],
  left: [-1, 0],
};
const ALL_DIRS: readonly Direction[] = ["up", "right", "down", "left"];

function simulateTilt(
  grid: string[],
  start: { mx: number; my: number; hasKey: boolean; crates: string[] },
  dir: Direction,
) {
  const h = grid.length;
  const w = grid[0].length;
  const walls = new Set<string>();
  const holes = new Set<string>();
  let key = "";
  let door = "";
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const id = `${x},${y}`;
      const ch = grid[y][x];
      if (ch === "#") walls.add(id);
      else if (ch === "H") holes.add(id);
      else if (ch === "K") key = id;
      else if (ch === "D") door = id;
    }
  }

  const [dx, dy] = DIR_VECTORS[dir];
  let mx = start.mx;
  let my = start.my;
  let hasKey = start.hasKey;
  const crates = new Set(start.crates);
  const plugs = new Set<string>();
  let anyMoved = false;

  for (let guard = 0; guard < 40; guard++) {
    type Mobile =
      | { kind: "marble"; x: number; y: number }
      | { kind: "crate"; x: number; y: number; id: string };
    const mobiles: Mobile[] = [{ kind: "marble", x: mx, y: my }];
    for (const id of [...crates].sort()) {
      const [x, y] = id.split(",").map(Number);
      mobiles.push({ kind: "crate", x, y, id });
    }
    mobiles.sort((a, b) => {
      const diff = b.x * dx + b.y * dy - (a.x * dx + a.y * dy);
      if (diff !== 0) return diff;
      return a.y !== b.y ? a.y - b.y : a.x - b.x;
    });

    let stepMoved = false;
    for (const item of mobiles) {
      const nx = item.x + dx;
      const ny = item.y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const nextId = `${nx},${ny}`;
      const isSolid =
        walls.has(nextId) ||
        (nextId === door && !hasKey) ||
        crates.has(nextId) ||
        (nx === mx && ny === my);
      const isOpenHole = holes.has(nextId) && !plugs.has(nextId);

      if (item.kind === "marble") {
        if (isOpenHole) {
          return { dead: true, win: false, moved: true, state: { mx: nx, my: ny, hasKey, crates: [...crates].sort() } };
        }
        if (isSolid) continue;
        mx = nx;
        my = ny;
        if (nextId === key) hasKey = true;
        stepMoved = true;
        anyMoved = true;
        if (nextId === door && hasKey) {
          return { dead: false, win: true, moved: true, state: { mx, my, hasKey, crates: [...crates].sort() } };
        }
      } else {
        if (!crates.has(item.id)) continue;
        if (isOpenHole) {
          crates.delete(item.id);
          plugs.add(nextId);
          stepMoved = true;
          anyMoved = true;
          continue;
        }
        if (isSolid) continue;
        crates.delete(item.id);
        crates.add(nextId);
        stepMoved = true;
        anyMoved = true;
      }
    }
    if (!stepMoved) break;
  }

  return {
    dead: false,
    win: false,
    moved: anyMoved,
    state: { mx, my, hasKey, crates: [...crates].sort() },
  };
}

function parseInitialState(grid: string[]) {
  let mx = -1;
  let my = -1;
  let keys = 0;
  let doors = 0;
  let marbles = 0;
  const crates: string[] = [];
  const w = grid[0]?.length ?? 0;

  for (let y = 0; y < grid.length; y++) {
    if (grid[y].length !== w) {
      throw new Error(`Non-rectangular grid at row ${y}`);
    }
    for (let x = 0; x < w; x++) {
      const ch = grid[y][x];
      if (!"#.MKDHC".includes(ch)) {
        throw new Error(`Invalid grid char '${ch}' at (${x},${y})`);
      }
      if (ch === "M") {
        mx = x;
        my = y;
        marbles++;
      } else if (ch === "K") keys++;
      else if (ch === "D") doors++;
      else if (ch === "C") crates.push(`${x},${y}`);
    }
  }
  if (marbles !== 1 || keys !== 1 || doors !== 1) {
    throw new Error(`Expected 1 M, 1 K, 1 D; got M=${marbles} K=${keys} D=${doors}`);
  }
  crates.sort();
  return { mx, my, hasKey: false, crates };
}

function bfsMinPar(grid: string[]): number | null {
  const init = parseInitialState(grid);
  const encode = (s: typeof init) => `${s.mx},${s.my}|${s.hasKey ? 1 : 0}|${s.crates.join(";")}`;
  const visited = new Set<string>([encode(init)]);
  const queue: { state: typeof init; depth: number }[] = [{ state: init, depth: 0 }];
  let head = 0;

  while (head < queue.length) {
    const { state, depth } = queue[head++];
    for (const dir of ALL_DIRS) {
      const res = simulateTilt(grid, state, dir);
      if (res.dead || !res.moved) continue;
      if (res.win) return depth + 1;
      const key = encode(res.state);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ state: res.state, depth: depth + 1 });
      }
    }
  }
  return null;
}

function verifyLevel(spec: LevelEntry, strictOptimal: boolean) {
  const init = parseInitialState(spec.grid);
  if (spec.solution.length !== spec.par) {
    throw new Error(`Level ${spec.id} (${spec.name}): par=${spec.par} != solution.length=${spec.solution.length}`);
  }
  let cur = init;
  for (let i = 0; i < spec.solution.length; i++) {
    const res = simulateTilt(spec.grid, cur, spec.solution[i]);
    if (res.dead) {
      throw new Error(`Level ${spec.id} (${spec.name}): marble died at step ${i + 1}`);
    }
    if (res.win) {
      if (i !== spec.solution.length - 1) {
        throw new Error(`Level ${spec.id} (${spec.name}): won early at step ${i + 1}/${spec.solution.length}`);
      }
      if (strictOptimal) {
        const minPar = bfsMinPar(spec.grid);
        if (minPar !== spec.par) {
          throw new Error(`Level ${spec.id} (${spec.name}): par=${spec.par} is not optimal (BFS min=${minPar})`);
        }
      }
      return;
    }
    cur = res.state;
  }
  throw new Error(`Level ${spec.id} (${spec.name}): solution did not win`);
}

function main() {
  const chapters = JSON.parse(
    readFileSync(resolve(LEVELS_DIR, "chapters.json"), "utf8"),
  ) as ChapterMeta[];

  const allLevels: LevelEntry[] = [];
  for (const ch of chapters) {
    const items = JSON.parse(
      readFileSync(resolve(LEVELS_DIR, ch.file), "utf8"),
    ) as LevelEntry[];
    for (const lv of items) {
      allLevels.push(lv);
    }
  }

  allLevels.sort((a, b) => a.id - b.id);
  for (let i = 0; i < allLevels.length; i++) {
    const expectedId = i + 1;
    if (allLevels[i].id !== expectedId) {
      throw new Error(`Expected level id ${expectedId}, got ${allLevels[i].id}`);
    }
    // Enforce strict BFS optimality on all new levels (31..100) and exact replay on all 1..100.
    verifyLevel(allLevels[i], allLevels[i].id > 30);
  }

  // Validate localized labels exist for en, zh, ja
  for (const ch of chapters) {
    if (!ch.titles?.en || !ch.titles?.zh || !ch.titles?.ja) {
      throw new Error(`Chapter ${ch.id} (${ch.title}) is missing en/zh/ja titles`);
    }
  }
  for (const lv of allLevels) {
    if (!lv.names?.en || !lv.names?.zh || !lv.names?.ja) {
      throw new Error(`Level ${lv.id} (${lv.name}) is missing en/zh/ja names`);
    }
  }

  // Generate Web TS catalog (only free levels 1..20 are emitted in plaintext;
  // levels 21..100 are encrypted at Vite build time via vite-level-vault.ts)
  const WEB_FREE_LEVEL_COUNT = 20;
  const freeLevels = allLevels.filter((lv) => lv.id <= WEB_FREE_LEVEL_COUNT);
  const webLines: string[] = [
    "// AUTO-GENERATED by scripts/sync-levels.ts — DO NOT EDIT DIRECTLY.",
    "// Edit levels/chapters.json and levels/ch*.json, then run `bun scripts/sync-levels.ts`.",
    "",
    'import type { LevelChapter, LevelSpec } from "./levels";',
    "",
    `export const WEB_FREE_LEVEL_COUNT = ${WEB_FREE_LEVEL_COUNT};`,
    `export const TOTAL_LEVEL_COUNT = ${allLevels.length};`,
    "",
    "export const LEVEL_CHAPTERS: readonly LevelChapter[] = [",
    ...chapters.map(
      (c) =>
        `  { id: ${c.id}, title: ${JSON.stringify(c.title)}, titles: ${JSON.stringify(c.titles)}, startId: ${c.startId}, endId: ${c.endId} },`,
    ),
    "];",
    "",
    "export const FREE_LEVELS: readonly LevelSpec[] = [",
    ...freeLevels.map(
      (lv) =>
        `  { id: ${lv.id}, name: ${JSON.stringify(lv.name)}, names: ${JSON.stringify(lv.names)}, par: ${lv.par}, grid: ${JSON.stringify(lv.grid)}, solution: ${JSON.stringify(lv.solution)} },`,
    ),
    "];",
    "",
  ];
  writeFileSync(resolve(ROOT, "web/src/game/levels.generated.ts"), webLines.join("\n"));

  // Generate Watch Swift catalog
  const swiftLines: string[] = [
    "// AUTO-GENERATED by scripts/sync-levels.ts — DO NOT EDIT DIRECTLY.",
    "// Edit levels/chapters.json and levels/ch*.json, then run `bun scripts/sync-levels.ts`.",
    "",
    "import Foundation",
    "",
    "public extension LevelCatalog {",
    "    static let chapters: [LevelChapter] = [",
    ...chapters.map(
      (c) =>
        `        LevelChapter(id: ${c.id}, title: ${JSON.stringify(c.title)}, startId: ${c.startId}, endId: ${c.endId}),`,
    ),
    "    ]",
    "",
    "    static let all: [LevelSpec] = [",
    ...allLevels.map((lv) => {
      const gridLit = `[${lv.grid.map((r) => JSON.stringify(r)).join(", ")}]`;
      const solLit = `[${lv.solution.map((d) => `.${d}`).join(", ")}]`;
      return `        LevelSpec(id: ${lv.id}, name: ${JSON.stringify(lv.name)}, enName: ${JSON.stringify(lv.names.en)}, par: ${lv.par}, grid: ${gridLit}, solution: ${solLit}),`;
    }),
    "    ]",
    "}",
    "",
  ];
  writeFileSync(
    resolve(ROOT, "watch/Tiltroom/Engine/LevelCatalog.generated.swift"),
    swiftLines.join("\n"),
  );

  const maxPar = Math.max(...allLevels.map((l) => l.par));
  console.log(
    `Synced ${allLevels.length} levels across ${chapters.length} chapters (max Par: ${maxPar}).`,
  );
}

main();
