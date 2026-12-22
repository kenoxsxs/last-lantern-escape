// Synthesised sound for The Last Lantern — no audio files, WebAudio only.
let ctx = null;
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  click: () => tone(880, 0.07, 'triangle', 0.05),
  paper: () => { tone(320, 0.16, 'sawtooth', 0.015, 0, -140); tone(520, 0.12, 'sawtooth', 0.01, 0.05, -200); },
  drawer: () => tone(140, 0.28, 'sawtooth', 0.04, 0, -60),
  key: () => { tone(1560, 0.12, 'triangle', 0.06); tone(2090, 0.18, 'triangle', 0.05, 0.07); },
  beep: (n) => tone(620 + n * 45, 0.11, 'square', 0.035),
  dial: () => tone(240, 0.06, 'square', 0.03),
  wrong: () => { tone(180, 0.22, 'square', 0.05); tone(150, 0.3, 'square', 0.05, 0.14); },
  unlock: () => { tone(523, 0.16, 'triangle', 0.07); tone(784, 0.16, 'triangle', 0.07, 0.12); tone(1046, 0.3, 'triangle', 0.08, 0.24); },
  creak: () => tone(90, 0.8, 'sawtooth', 0.045, 0, 70),
  tick: () => tone(1200, 0.03, 'square', 0.012),
  chime: () => [659, 880, 988, 1318].forEach((f, i) => tone(f, 0.5, 'sine', 0.06, i * 0.16)),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.55, 'triangle', 0.07, i * 0.15)),
};
