import { describe, expect, it } from "vitest";
import { cueForTilt, stepsForCue, type SfxCue } from "./sfx";

const CUES: SfxCue[] = ["aim", "blocked", "slide", "key", "fall", "win", "undo"];

describe("web sfx cues", () => {
  it("gives every gameplay cue a short audible tone", () => {
    for (const cue of CUES) {
      const steps = stepsForCue(cue);
      expect(steps.length).toBeGreaterThan(0);
      for (const step of steps) {
        expect(step.freq).toBeGreaterThan(40);
        expect(step.duration).toBeGreaterThan(0);
        expect(step.duration).toBeLessThan(0.4);
        expect(step.gain).toBeGreaterThan(0);
        expect(step.gain).toBeLessThan(0.2);
      }
    }
  });

  it("keeps the win chime longer than the aim click", () => {
    const end = (cue: SfxCue) =>
      stepsForCue(cue).reduce((max, step) => Math.max(max, step.delay + step.duration), 0);
    expect(end("win")).toBeGreaterThan(end("aim"));
  });

  it("maps a tilt to one settle cue, with win and falling ahead of the key", () => {
    expect(cueForTilt({ moved: false, dead: false, win: false, collectedKey: false })).toBe("blocked");
    expect(cueForTilt({ moved: true, dead: true, win: false, collectedKey: false })).toBe("fall");
    expect(cueForTilt({ moved: true, dead: false, win: true, collectedKey: true })).toBe("win");
    expect(cueForTilt({ moved: true, dead: false, win: false, collectedKey: true })).toBe("key");
    expect(cueForTilt({ moved: true, dead: false, win: false, collectedKey: false })).toBe("slide");
  });
});
