/** All sound is made here with Web Audio: struck gongs, drums, a crackling fire. No recordings. PROVISIONAL - NOT CANON: waits for a cultural review. */
const KEY = 'hari-ng-kapuluan:sound';
const read = (): boolean => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
let on = read();
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let air: AudioBuffer | null = null;
let music = 0;

/** Browsers allow sound only after a touch, so this runs on every tap until it works. */
export function wake(): void {
  if (!on || ctx) { if (on && ctx?.state === 'suspended' && !document.hidden) void ctx.resume(); return; }
  try { ctx = new AudioContext(); } catch { return; }
  out = ctx.createGain();
  out.gain.value = 0.55;
  const soft = ctx.createDynamicsCompressor();
  out.connect(soft).connect(ctx.destination);
  air = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = air.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  document.addEventListener('visibilitychange', () => { if (ctx && on) void (document.hidden ? ctx.suspend() : ctx.resume()); });
  ambience();
}
export const soundOn = (): boolean => on;
export function setSound(v: boolean): void {
  on = v;
  try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch { /* the choice lasts until the page closes */ }
  if (v) wake(); else void ctx?.suspend();
}

function tone(f: number, at: number, len: number, vol: number, type: OscillatorType = 'sine', to = f): void {
  if (!ctx || !out) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, to), at + len);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + len + 0.05);
}
function hiss(at: number, len: number, vol: number, f: number, q = 1): void {
  if (!ctx || !out || !air) return;
  const s = ctx.createBufferSource();
  s.buffer = air;
  const b = ctx.createBiquadFilter();
  b.type = 'bandpass';
  b.frequency.value = f;
  b.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  s.connect(b).connect(g).connect(out);
  s.start(at, Math.random());
  s.stop(at + len + 0.02);
}
/** A struck bronze gong: partials that are not whole multiples, the high ones dying first. */
const gong = (f: number, at: number, vol: number, len: number): void => {
  for (const [k, v, l] of [[1, 1, 1], [1.52, 0.5, 0.7], [2.43, 0.34, 0.45], [3.61, 0.2, 0.28], [5.2, 0.12, 0.14]] as const) tone(f * k, at, len * l, vol * v);
};
const drum = (at: number, vol: number, f = 95): void => { tone(f, at, 0.32, vol, 'sine', f * 0.42); hiss(at, 0.05, vol * 0.5, 900); };

export type Sound = 'tap' | 'open' | 'close' | 'coins' | 'build' | 'win' | 'lose' | 'gong' | 'hit' | 'no' | 'rise' | 'rival' | 'sugod' | 'tuso' | 'daluyong' | 'hasik';
export function play(s: Sound): void {
  if (!on || !ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + 0.005;
  if (s === 'tap') { tone(520, t, 0.07, 0.16, 'triangle', 300); hiss(t, 0.03, 0.12, 2400); }
  else if (s === 'open') { hiss(t, 0.2, 0.09, 1200, 0.6); gong(392, t, 0.05, 0.7); }
  else if (s === 'close') hiss(t, 0.14, 0.08, 700, 0.6);
  else if (s === 'coins') for (let i = 0; i < 7; i++) tone(1500 + Math.random() * 1500, t + i * 0.055, 0.22, 0.07, 'triangle');
  else if (s === 'build') { drum(t, 0.5, 150); drum(t + 0.16, 0.5, 130); drum(t + 0.36, 0.7, 105); }
  else if (s === 'gong') { gong(98, t, 0.5, 4.5); drum(t, 0.6, 70); }
  else if (s === 'rival') { gong(73, t, 0.5, 5); for (let i = 0; i < 9; i++) drum(t + 0.5 + i * 0.26 - i * i * 0.008, 0.25 + i * 0.05, 78); }
  else if (s === 'sugod') { for (let i = 0; i < 10; i++) drum(t + i * 0.085, 0.3 + i * 0.03, 120); tone(180, t, 0.9, 0.16, 'sawtooth', 420); }
  else if (s === 'tuso') { hiss(t, 1.1, 0.2, 480, 1.4); tone(620, t, 1, 0.09, 'sine', 190); tone(655, t + 0.06, 1, 0.08, 'sine', 175); }
  else if (s === 'daluyong') { hiss(t, 1.3, 0.42, 620, 0.5); hiss(t + 0.35, 0.9, 0.34, 1900, 0.6); drum(t + 0.45, 0.8, 62); }
  else if (s === 'hasik') { gong(196, t, 0.26, 2.4); gong(294, t + 0.14, 0.2, 2.2); gong(392, t + 0.28, 0.16, 2); drum(t, 0.6, 84); }
  else if (s === 'hit') { drum(t, 0.4, 110); hiss(t, 0.12, 0.16, 3200, 2); }
  else if (s === 'no') tone(170, t, 0.16, 0.2, 'triangle', 120);
  else if (s === 'rise') [392, 466, 587, 698, 784].forEach((f, i) => gong(f, t + i * 0.08, 0.1, 1.1));
  else if (s === 'win') { [294, 349, 440, 587].forEach((f, i) => gong(f, t + i * 0.13, 0.17, 1.8)); gong(98, t + 0.52, 0.45, 4); for (let i = 0; i < 6; i++) drum(t + i * 0.13, 0.35); }
  else if (s === 'lose') { gong(110, t, 0.35, 4); gong(82, t + 0.55, 0.35, 5); }
}

/** A quiet fire, and gong phrases on a five-note row that never repeat exactly. */
const ROW = [196, 233.1, 261.6, 293.7, 349.2, 392, 466.2, 523.3];
function ambience(): void {
  window.clearTimeout(music);
  if (on && ctx?.state === 'running' && !document.hidden) {
    const t = ctx.currentTime + 0.05;
    for (let i = 0; i < 9; i++) hiss(t + Math.random() * 4, 0.02 + Math.random() * 0.05, 0.02 + Math.random() * 0.03, 1500 + Math.random() * 3000, 3);
    if (Math.random() < 0.8) {
      let i = Math.floor(Math.random() * ROW.length);
      const n = 3 + Math.floor(Math.random() * 5);
      for (let k = 0; k < n; k++) {
        gong(ROW[i]!, t + k * 0.42 + (Math.random() < 0.25 ? 0.21 : 0), 0.045, 2.2);
        i = Math.max(0, Math.min(ROW.length - 1, i + Math.floor(Math.random() * 5) - 2));
      }
    }
    if (Math.random() < 0.4) gong(65.4, t, 0.11, 6);
  }
  music = window.setTimeout(ambience, 4200);
}
