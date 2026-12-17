import { useEffect, useState } from "react";

const MUTE_KEY = "see-enjoy-sound-muted-v1";

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (isMuted()) return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    window.dispatchEvent(new CustomEvent("see-enjoy-mute-change", { detail: muted }));
  } catch {
    // ignore
  }
}

export function useSoundMute() {
  const [muted, setMutedState] = useState<boolean>(() => isMuted());
  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<boolean>;
      setMutedState(typeof ce.detail === "boolean" ? ce.detail : isMuted());
    };
    window.addEventListener("see-enjoy-mute-change", handler);
    return () => window.removeEventListener("see-enjoy-mute-change", handler);
  }, []);
  const toggle = () => setMuted(!muted);
  return { muted, toggle };
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", gainVal = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.01);
}

/** Crisp tactile ivory tile clack (Okey / Mahjong / Dominoes) */
export function playTileClack() {
  tone(920, 0.045, "triangle", 0.09, 0);
  tone(1680, 0.028, "sine", 0.045, 0.006);
}

/** Soft paper/card snap (UNO / Remi / Bridge) */
export function playCardFlip() {
  tone(480, 0.05, "triangle", 0.055, 0);
  tone(640, 0.035, "sine", 0.035, 0.015);
}

/** Quick triple rattle for wooden/ivory dice */
export function playDiceRoll() {
  tone(620, 0.035, "square", 0.03, 0);
  tone(780, 0.035, "square", 0.03, 0.065);
  tone(540, 0.04, "triangle", 0.045, 0.13);
}

/** Ascending bright jewel/box chime scaled by combo */
export function playGemMatch(combo = 1) {
  const base = 523.25 * Math.pow(1.09, Math.min(combo - 1, 8));
  tone(base, 0.14, "sine", 0.075, 0);
  tone(base * 1.25, 0.16, "triangle", 0.055, 0.05);
}

/** Mechanical slot reel stop tick */
export function playSlotTick() {
  tone(340, 0.03, "square", 0.035, 0);
}

/** Subtle low nudge for invalid actions */
export function playError() {
  tone(190, 0.09, "sawtooth", 0.04, 0);
  tone(155, 0.11, "sawtooth", 0.035, 0.08);
}

/** Warm golden victory arpeggio */
export function playWinFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    tone(n, 0.24, "triangle", 0.08, i * 0.085);
  });
}
