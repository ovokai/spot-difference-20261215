// audio.js — tiny synthesized sound effects, no audio files.
// A soft two-note chime for a find (rising with the combo), a low thud
// for a wrong click, and a little arpeggio when a scene is cleared.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(combo = 1) {
  const base = 620 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
}

export function playWrong() {
  tone(150, 0, 0.2, 'square', 0.07);
  tone(112, 0.05, 0.26, 'square', 0.06);
}

export function playHint() {
  tone(880, 0, 0.16, 'triangle', 0.12);
  tone(1174, 0.1, 0.24, 'triangle', 0.12);
}

export function playClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.15));
}

export function playTick() { tone(1046, 0, 0.07, 'sine', 0.06); }
