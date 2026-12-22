import type { ResourceId } from '../../application';
import { gameIcon, type GameIcon } from './icons';
import { play } from './sound';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const layer = (root: HTMLElement): HTMLElement => {
  let l = document.getElementById('fx');
  if (!l) { l = document.createElement('div'); l.id = 'fx'; l.setAttribute('aria-hidden', 'true'); (root.parentElement ?? document.body).append(l); }
  return l;
};
const middle = (r: DOMRect): [number, number] => [r.left + r.width / 2, r.top + r.height / 2];

/** What was gained flies from where the player tapped to its place in the top bar. */
export function fly(root: HTMLElement, from: DOMRect | null, gained: readonly (readonly [ResourceId, number])[]): void {
  if (gained.length === 0) return;
  play('coins');
  if (calm.matches) return;
  const box = root.getBoundingClientRect();
  const [x0, y0] = from && from.width > 0 ? middle(from) : [box.left + box.width / 2, box.top + box.height * 0.55];
  const l = layer(root);
  gained.forEach(([id], g) => {
    const chip = root.querySelector<HTMLElement>(`[data-act="resource:${id}"]`);
    if (!chip) return;
    const [x1, y1] = middle(chip.getBoundingClientRect());
    for (let i = 0; i < 8; i++) {
      const e = document.createElement('div');
      e.className = 'fly';
      e.innerHTML = gameIcon(id, 30);
      l.append(e);
      const a = Math.random() * 6.28;
      const r = 30 + Math.random() * 60;
      const mid = `translate(${x0 + Math.cos(a) * r}px, ${y0 + Math.sin(a) * r}px) scale(1.15)`;
      e.animate([{ transform: `translate(${x0}px, ${y0}px) scale(.2)`, opacity: 0 }, { transform: mid, opacity: 1, offset: 0.35, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(${x1}px, ${y1}px) scale(.55)`, opacity: 1 }],
        { duration: 720 + i * 45, delay: g * 90 + i * 22, easing: 'ease-out', fill: 'backwards' }).finished.finally(() => e.remove()).catch(() => undefined);
    }
    chip.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', filter: 'brightness(1.7)' }, { transform: 'scale(1)' }], { duration: 420, delay: 760 + g * 90 });
  });
}

/** Rays, sparks and one large picture for something worth stopping for. */
/** Hearts drift up from below. */
export function hearts(root: HTMLElement): void {
  if (calm.matches) return;
  const e = document.createElement('div');
  e.className = 'heart-rain';
  e.innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37) % 96}%;--d:${(i * 83) % 700}ms;--s:${16 + ((i * 7) % 20)}px;--w:${((i * 29) % 60) - 30}px">♥</i>`).join('');
  layer(root).append(e);
  window.setTimeout(() => e.remove(), 2600);
}
export function celebrate(root: HTMLElement, icon: GameIcon, title: string, text = ''): void {
  play('rise');
  if (calm.matches) return;
  const e = document.createElement('div');
  e.className = 'jubilee';
  e.innerHTML = `<i class="beams"></i>${Array.from({ length: 16 }, (_, i) => `<i class="spark" style="--a:${i * 22.5}deg;--d:${(i % 4) * 40}ms"></i>`).join('')}${gameIcon(icon, 120)}<b></b><small></small>`;
  e.querySelector('b')!.textContent = title;
  e.querySelector('small')!.textContent = text;
  layer(root).append(e);
  window.setTimeout(() => e.remove(), 1750);
}

/** The moment before a called hero steps out: the horn sounds, light in the colour of their rarity rises, then a flash. */
export function reveal(root: HTMLElement, rarity: string, name: string, word: string): void {
  play('gong');
  window.setTimeout(() => play('win'), calm.matches ? 0 : 900);
  if (calm.matches) return;
  const e = document.createElement('div');
  e.className = `call-in ${rarity}`;
  e.innerHTML = `<i class="beams"></i><i class="pillar"></i>${gameIcon('horn', 130)}<b></b><small></small><i class="flash"></i>`;
  e.querySelector('b')!.textContent = name;
  e.querySelector('small')!.textContent = word;
  layer(root).append(e);
  window.setTimeout(() => e.remove(), 2100);
}
