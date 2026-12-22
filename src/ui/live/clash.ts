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
export function endClash(): void { canvas?.remove(); bits = []; }

function step(now: number): void {
  const g = canvas?.isConnected ? canvas.getContext('2d') : null;
  if (!canvas || !g) return;
  requestAnimationFrame(step);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  g.clearRect(0, 0, canvas.width, canvas.height);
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
