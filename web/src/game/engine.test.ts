import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseLevel, snapVectorToDirection, tiltDiscrete } from "./engine";
import {
  FREE_LEVELS,
  LEVEL_CHAPTERS,
  type LevelSpec,
  TOTAL_LEVEL_COUNT,
  WEB_FREE_LEVEL_COUNT,
} from "./levels";

function loadAllCanonicalLevels(): LevelSpec[] {
  const levelsDir = resolve(import.meta.dirname, "../../../levels");
  const chapters = JSON.parse(
    readFileSync(resolve(levelsDir, "chapters.json"), "utf8"),
  ) as Array<{ file: string }>;
  const out: LevelSpec[] = [];
  for (const ch of chapters) {
    const items = JSON.parse(
      readFileSync(resolve(levelsDir, ch.file), "utf8"),
    ) as LevelSpec[];
    out.push(...items);
  }
  out.sort((a, b) => a.id - b.id);
  return out;
}

describe("tiltDiscrete 4-way gravity engine", () => {
  it("exposes only the first 20 free levels in the web plaintext catalog", () => {
    expect(FREE_LEVELS).toHaveLength(WEB_FREE_LEVEL_COUNT);
    expect(WEB_FREE_LEVEL_COUNT).toBe(20);
    expect(TOTAL_LEVEL_COUNT).toBe(100);
    expect(FREE_LEVELS.at(-1)?.id).toBe(20);
  });

  it("solves all 100 watchOS levels with their official par solutions", () => {
    const allLevels = loadAllCanonicalLevels();
    expect(allLevels).toHaveLength(100);
    expect(LEVEL_CHAPTERS).toHaveLength(5);

    for (const spec of allLevels) {
      const { level, initialState } = parseLevel(spec);
      let current = initialState;
      let won = false;

      expect(spec.solution.length).toBe(spec.par);

      for (let i = 0; i < spec.solution.length; i++) {
        const result = tiltDiscrete(level, current, spec.solution[i]);
        expect(result.dead).toBe(false);
        current = result.state;
        if (result.win) {
          expect(i).toBe(spec.solution.length - 1);
          won = true;
          break;
        }
      }

      expect(won).toBe(true);
    }
  });

  it("kills the marble when sliding directly into an open hole", () => {
    const { level, initialState } = parseLevel(FREE_LEVELS[3]);
    const result = tiltDiscrete(level, initialState, "right");
    expect(result.dead).toBe(true);
    expect(result.win).toBe(false);
    expect(result.frames.at(-1)?.fall).toBe(true);
  });

  it("blocks the marble at a locked door until the key is collected", () => {
    const { level, initialState } = parseLevel(FREE_LEVELS[4]);
    const result = tiltDiscrete(level, initialState, "right");
    expect(result.win).toBe(false);
    expect(result.dead).toBe(false);
    expect(result.state.hasKey).toBe(false);
    expect(result.state.mx).toBe(3);
  });

  it("snaps gyroscope drag vectors to the nearest 4-way direction with deadzone", () => {
    expect(snapVectorToDirection(5, 4, 12)).toBeNull();
    expect(snapVectorToDirection(24, 6, 12)).toBe("right");
    expect(snapVectorToDirection(-30, 8, 12)).toBe("left");
    expect(snapVectorToDirection(4, -22, 12)).toBe("up");
    expect(snapVectorToDirection(8, 25, 12)).toBe("down");
  });
});
