import { useCallback, useMemo, useState } from "react";
import { MUTE_KEY } from "./game/constants";

let audioContext = null;

function getContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioContext) audioContext = new Ctx();
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone(muted, freq, dur = 0.07, type = "sine", gain = 0.035, slideTo = null) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  env.gain.setValueAtTime(gain, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function blastTone(muted) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.65);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(900, t);
  filter.frequency.exponentialRampToValueAtTime(90, t + 0.6);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.16, t);
  src.connect(filter).connect(env).connect(ctx.destination);
  src.start(t);
  tone(muted, 62, 0.5, "sawtooth", 0.05, 32);
}

function chimeTone(muted) {
  if (muted) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    setTimeout(() => tone(muted, freq, 0.35, "sine", 0.045), i * 90);
  });
}

export function useSound() {
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const toggle = useCallback(() => {
    const next = !muted;
    setMuted(next);
    try {
      localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    if (!next) tone(false, 760, 0.08, "sine", 0.03);
  }, [muted]);

  const sound = useMemo(
    () => ({
      tick: () => tone(muted, 320 + Math.random() * 90, 0.045, "triangle", 0.025),
      flag: () => tone(muted, 880, 0.055, "sine", 0.03),
      unflag: () => tone(muted, 560, 0.05, "sine", 0.025),
      error: () => tone(muted, 150, 0.12, "square", 0.03),
      reset: () => tone(muted, 700, 0.06, "triangle", 0.03, 1100),
      blast: () => blastTone(muted),
      chime: () => chimeTone(muted),
      warm: () => getContext(),
    }),
    [muted]
  );

  return { muted, toggle, sound };
}