export type SfxCue = "aim" | "blocked" | "slide" | "key" | "fall" | "win" | "undo";

export interface ToneStep {
  type: OscillatorType;
  freq: number;
  slideTo?: number;
  gain: number;
  attack: number;
  duration: number;
  delay: number;
}

const MUTE_KEY = "tiltroom:web:sfx-muted";

export function stepsForCue(cue: SfxCue): readonly ToneStep[] {
  switch (cue) {
    case "aim":
      return [{ type: "triangle", freq: 740, gain: 0.07, attack: 0.004, duration: 0.04, delay: 0 }];
    case "blocked":
      return [{ type: "square", freq: 150, slideTo: 90, gain: 0.035, attack: 0.002, duration: 0.08, delay: 0 }];
    case "slide":
      return [{ type: "sine", freq: 240, slideTo: 150, gain: 0.09, attack: 0.004, duration: 0.1, delay: 0 }];
    case "key":
      return [
        { type: "sine", freq: 660, gain: 0.07, attack: 0.004, duration: 0.08, delay: 0 },
        { type: "sine", freq: 990, gain: 0.06, attack: 0.004, duration: 0.12, delay: 0.07 },
      ];
    case "fall":
      return [{ type: "sawtooth", freq: 260, slideTo: 70, gain: 0.05, attack: 0.004, duration: 0.26, delay: 0 }];
    case "win":
      return [
        { type: "sine", freq: 523, gain: 0.07, attack: 0.005, duration: 0.12, delay: 0 },
        { type: "sine", freq: 659, gain: 0.07, attack: 0.005, duration: 0.12, delay: 0.1 },
        { type: "sine", freq: 784, gain: 0.07, attack: 0.005, duration: 0.2, delay: 0.2 },
      ];
    case "undo":
      return [{ type: "sine", freq: 392, slideTo: 320, gain: 0.05, attack: 0.004, duration: 0.07, delay: 0 }];
  }
}

export function cueForTilt(outcome: {
  moved: boolean;
  dead: boolean;
  win: boolean;
  collectedKey: boolean;
}): SfxCue {
  if (!outcome.moved) return "blocked";
  if (outcome.dead) return "fall";
  if (outcome.win) return "win";
  if (outcome.collectedKey) return "key";
  return "slide";
}

let ctx: AudioContext | null = null;
let muted = false;
let muteLoaded = false;

export function isSfxMuted(): boolean {
  if (!muteLoaded && typeof window !== "undefined") {
    try {
      muted = window.localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      muted = false;
    }
    muteLoaded = true;
  }
  return muted;
}

export function setSfxMuted(next: boolean): void {
  muted = next;
  muteLoaded = true;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MUTE_KEY, next ? "1" : "0");
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function unlockSfx(): void {
  const audio = ensureCtx();
  if (audio && audio.state === "suspended") {
    void audio.resume();
  }
}

export function playSfx(cue: SfxCue): void {
  if (isSfxMuted()) return;
  const audio = ensureCtx();
  if (!audio) return;
  if (audio.state === "suspended") {
    void audio.resume();
  }

  const now = audio.currentTime;
  for (const step of stepsForCue(cue)) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = step.type;
    osc.frequency.setValueAtTime(step.freq, now + step.delay);
    if (step.slideTo) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, step.slideTo),
        now + step.delay + step.duration,
      );
    }
    gain.gain.setValueAtTime(0.0001, now + step.delay);
    gain.gain.exponentialRampToValueAtTime(step.gain, now + step.delay + step.attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + step.delay + step.duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now + step.delay);
    osc.stop(now + step.delay + step.duration + 0.02);
  }
}
