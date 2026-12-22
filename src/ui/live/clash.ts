import type { ActiveSkillId } from '../../application';
import { play } from './sound';

/** Dust, sparks and shaking for a battle that is already decided. It draws over the field and changes nothing. */
interface Bit { x: number; y: number; vx: number; vy: number; r: number; life: number; age: number; kind: 0 | 1 | 2 }
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let bits: Bit[] = [];
let canvas: HTMLCanvasElement | null = null;
let last = 0;
const rnd = (a: number, b: number): number => a + Math.random() * (b - a);

export function clash(field: HTMLElement | null, moment: 'march' | 'strike' | 'skill' | 'end', by: 'player' | 'enemy', speed: number): void {
  if (!field) return;
  play(moment === 'skill' ? 'gong' : 'hit');
  if (calm.matches) return;
  if (moment === 'strike' || moment === 'skill') {
    const s = moment === 'skill' ? 9 : 5;
    field.animate(Array.from({ length: 7 }, (_, i) => ({ transform: i === 0 || i === 6 ? 'none' : `translate(${rnd(-s, s)}px, ${rnd(-s, s)}px) scale(1.02)` })), { duration: 320 / speed, delay: moment === 'strike' ? 300 / speed : 0 });
  }
  const box = field.getBoundingClientRect();
  if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'clash'; canvas.setAttribute('aria-hidden', 'true'); }
  if (!canvas.isConnected) { (document.getElementById('app')?.parentElement ?? document.body).append(canvas); bits = []; last = performance.now(); requestAnimationFrame(step); }
  Object.assign(canvas.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
  if (canvas.width !== Math.round(box.width) || canvas.height !== Math.round(box.height)) { canvas.width = Math.round(box.width); canvas.height = Math.round(box.height); }
  const [w, h] = [canvas.width, canvas.height];
  const add = (n: number, f: () => Omit<Bit, 'age'>): void => { for (let i = 0; i < n && bits.length < 260; i++) bits.push({ ...f(), age: -rnd(0, 0.16) }); };
  const wait = moment === 'strike' ? 230 / speed : 0;
  window.setTimeout(() => {
    const dust = (x0: number, x1: number, n: number): void => add(n, () => ({ x: rnd(x0, x1) * w, y: rnd(0.25, 0.95) * h, vx: rnd(-26, 26), vy: rnd(-34, -6), r: rnd(12, 34), life: rnd(0.6, 1.3), kind: 0 }));
    if (moment === 'march') { dust(0.02, 0.4, 30); dust(0.6, 0.98, 30); return; }
    if (moment === 'end') { dust(0.1, 0.9, 40); return; }
    const c = by === 'player' ? 0.62 : 0.38;
    dust(c - 0.2, c + 0.2, 26);
    add(moment === 'skill' ? 90 : 46, () => { const a = rnd(0, 6.28), v = rnd(60, 340); return { x: c * w + rnd(-40, 40), y: rnd(0.28, 0.9) * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: rnd(1.2, 2.8), life: rnd(0.25, 0.6), kind: 1 }; });
    add(7, () => ({ x: (c + rnd(-0.14, 0.14)) * w, y: rnd(0.3, 0.9) * h, vx: by === 'player' ? 1 : -1, vy: rnd(-0.7, 0.7), r: rnd(26, 54), life: 0.26, kind: 2 }));
  }, wait);
}
export function endClash(): void { canvas?.remove(); bits = []; spell = null; }

/** Each battle skill has a look of its own. `x` runs from the caster's side (0) to the other side (1). */
let spell: { id: ActiveSkillId; by: 'player' | 'enemy'; from: number; ms: number } | null = null;
export function cast(field: HTMLElement | null, id: ActiveSkillId, by: 'player' | 'enemy', speed: number): void {
  if (!field) return;
  const wait = 850 / speed;
  window.setTimeout(() => {
    if (!field.isConnected) return;
    play(id);
    if (calm.matches) return;
    spell = { id, by, from: performance.now(), ms: 1150 / speed };
    if (id === 'daluyong') field.animate([{ transform: 'none' }, { transform: 'translate(-9px, 5px) scale(1.03)' }, { transform: 'translate(8px, -6px) scale(1.03)' }, { transform: 'translate(-5px, 3px) scale(1.02)' }, { transform: 'none' }], { duration: 520 / speed, delay: 380 / speed });
  }, wait);
}
const TAU = Math.PI * 2;
const ease = (t: number): number => 1 - (1 - t) ** 3;
/** A steady random number for the n-th piece of an effect. */
const pick = (n: number): number => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
function paintSpell(g: CanvasRenderingContext2D, w: number, h: number, now: number): void {
  if (!spell) return;
  const t = Math.max(0, (now - spell.from) / spell.ms); // a frame may carry a time from just before the spell
  if (t >= 1) { spell = null; return; }
  const fade = Math.min(1, t * 7) * Math.min(1, (1 - t) * 3.2);
  g.save();
  if (spell.by === 'enemy') { g.translate(w, 0); g.scale(-1, 1); } // always drawn left to right
  if (spell.id === 'sugod') {
    // Fire rises under the caster's army and streaks forward.
    g.globalCompositeOperation = 'lighter';
    const heat = g.createLinearGradient(0, 0, w * 0.62, 0);
    heat.addColorStop(0, `rgba(255,96,20,${0.5 * fade})`); heat.addColorStop(1, 'rgba(255,96,20,0)');
    g.fillStyle = heat; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const p = (t * (1.1 + pick(i)) + pick(i + 50)) % 1.2;
      const x = p * w * 1.15 - 60; const y = (0.14 + pick(i + 100) * 0.84) * h; const l = 60 + pick(i + 150) * 130;
      const s = g.createLinearGradient(x - l, 0, x, 0);
      s.addColorStop(0, 'rgba(255,60,10,0)'); s.addColorStop(0.75, `rgba(255,130,30,${0.75 * fade})`); s.addColorStop(1, `rgba(255,244,190,${fade})`);
      g.strokeStyle = s; g.lineWidth = 2 + pick(i + 200) * 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x - l / 2, y + Math.sin(i + t * 20) * 8, x, y); g.stroke();
    }
  } else if (spell.id === 'tuso') {
    // Night-coloured smoke closes over the other army, with false lights moving in it.
    for (let i = 0; i < 34; i++) {
      const a = pick(i) * TAU + t * (2 + pick(i + 9)); const d = pick(i + 20) * (1.25 - t * 0.35);
      const x = w * (0.1 + 0.68 * ease(Math.min(1, t * 1.9))) + Math.cos(a) * d * w * 0.34; const y = h * 0.56 + Math.sin(a) * d * h * 0.46; const r = w * (0.1 + pick(i + 40) * 0.15);
      const s = g.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, `rgba(${46 + (i % 3) * 22},24,${84 + (i % 4) * 18},${0.55 * fade})`); s.addColorStop(1, 'rgba(30,14,60,0)');
      g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const x = w * (0.52 + pick(i + 7) * 0.46) + Math.sin(t * 6 + i) * 16; const y = h * (0.18 + pick(i + 77) * 0.76) - t * 26; const r = 10 + pick(i + 5) * 12; const k = fade * (0.5 + 0.5 * Math.sin(t * 22 + i * 2));
      const s = g.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, `rgba(225,190,255,${k})`); s.addColorStop(0.3, `rgba(160,96,255,${0.6 * k})`); s.addColorStop(1, 'rgba(120,60,255,0)');
      g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  } else if (spell.id === 'daluyong') {
    // A wall of water crosses the field and breaks over the other army.
    const front = w * (-0.25 + 1.5 * ease(t) ** 1.15);
    for (let k = 2; k >= 0; k--) {
      const lag = k * w * 0.09; const crest = (y: number): number => front - lag + Math.sin(y / 34 + t * 13 + k * 2) * 11 + Math.sin(y / 13 - t * 19) * 5 - ((y / h - 0.55) ** 2) * w * 0.32;
      const s = g.createLinearGradient(front - lag - w * 0.55, 0, front - lag, 0);
      s.addColorStop(0, 'rgba(10,70,130,0)'); s.addColorStop(0.6, `rgba(${16 + k * 8},110,175,${0.62 * fade})`); s.addColorStop(1, `rgba(120,225,240,${0.82 * fade})`);
      g.fillStyle = s; g.beginPath(); g.moveTo(front - lag - w * 0.6, 0); for (let y = 0; y <= h; y += 12) g.lineTo(crest(y), y); g.lineTo(front - lag - w * 0.6, h); g.closePath(); g.fill();
      g.strokeStyle = `rgba(240,253,255,${(0.95 - k * 0.25) * fade})`; g.lineWidth = 9 - k * 2.5; g.lineJoin = 'round'; g.beginPath(); for (let y = 0; y <= h; y += 12) { if (y === 0) g.moveTo(crest(y), y); else g.lineTo(crest(y), y); } g.stroke();
    }
    g.fillStyle = `rgba(245,254,255,${0.9 * fade})`;
    for (let i = 0; i < 90; i++) { const y = pick(i) * h; const d = pick(i + 300); g.beginPath(); g.arc(front + (d - 0.35) * 74 - ((y / h - 0.55) ** 2) * w * 0.32, y - Math.sin(t * 9 + i) * 16, 1.2 + pick(i + 600) * 4.2, 0, TAU); g.fill(); }
  } else {
    // Hasik: light like sprouting rice stands up in front of the caster's army and holds.
    const grow = ease(Math.min(1, t * 2.4)); const cx = -w * 0.12; const cy = h * 0.57;
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const r = (0.62 + k * 0.035) * w * grow;
      g.strokeStyle = `rgba(${k === 1 ? '255,226,120' : '130,235,150'},${(0.95 - k * 0.25) * fade})`; g.lineWidth = k === 1 ? 3 : 7 - k * 2;
      g.beginPath(); g.ellipse(cx, cy, r, h * 0.47 * grow, 0, -1.25, 1.25); g.stroke();
    }
    const s = g.createRadialGradient(cx, cy, w * 0.2, cx, cy, w * 0.66);
    s.addColorStop(0, 'rgba(120,235,140,0)'); s.addColorStop(0.9, `rgba(150,240,130,${0.34 * fade})`); s.addColorStop(1, 'rgba(255,230,120,0)');
    g.fillStyle = s; g.fillRect(0, 0, w * 0.62, h);
    for (let i = 0; i < 34; i++) {
      const x = pick(i) * w * 0.48; const base = h * (0.2 + pick(i + 60) * 0.78); const l = (26 + pick(i + 30) * 46) * ease(Math.max(0, Math.min(1, t * 3 - pick(i + 90) * 0.7))); const lean = Math.sin(t * 6 + i) * 6 + 8;
      g.strokeStyle = `rgba(${i % 3 === 0 ? '255,222,110' : '140,238,140'},${0.85 * fade})`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x, base - l * 0.6, x + lean, base - l); g.stroke();
      g.fillStyle = `rgba(255,238,150,${0.9 * fade})`; g.beginPath(); g.ellipse(x + lean, base - l, 2.4, 5, 0.5, 0, TAU); g.fill();
    }
  }
  g.restore();
}

function step(now: number): void {
  const g = canvas?.isConnected ? canvas.getContext('2d') : null;
  if (!canvas || !g) return;
  requestAnimationFrame(step);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  g.clearRect(0, 0, canvas.width, canvas.height);
  paintSpell(g, canvas.width, canvas.height, now);
  g.globalCompositeOperation = 'source-over';
  bits = bits.filter((b) => (b.age += dt) < b.life);
  for (const b of bits) {
    if (b.age < 0) continue;
    const t = b.age / b.life;
    if (b.kind === 0) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      g.globalCompositeOperation = 'source-over';
      const r = b.r * (0.6 + t);
      const s = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
      s.addColorStop(0, `rgba(214,184,132,${0.42 * (1 - t)})`);
      s.addColorStop(1, 'rgba(214,184,132,0)');
      g.fillStyle = s;
      g.fillRect(b.x - r, b.y - r, r * 2, r * 2);
    } else if (b.kind === 1) {
      g.globalCompositeOperation = 'lighter';
      b.vy += 520 * dt;
      g.strokeStyle = `rgba(255,${200 - 110 * t},${110 - 90 * t},${1 - t})`;
      g.lineWidth = b.r;
      g.beginPath(); g.moveTo(b.x, b.y);
      b.x += b.vx * dt; b.y += b.vy * dt;
      g.lineTo(b.x + b.vx * 0.035, b.y + b.vy * 0.035); g.stroke();
    } else {
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(255,246,214,${1 - t})`;
      g.lineWidth = 5 * (1 - t);
      const a = b.vy + (b.vx > 0 ? 0 : Math.PI);
      g.beginPath(); g.arc(b.x, b.y, b.r, a - 1.1, a - 1.1 + 2.2 * Math.min(1, t * 2.4)); g.stroke();
    }
  }
}
