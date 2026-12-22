import { Stage } from './stage';
import { sceneOf } from './scenes';

/**
 * Turns every `<div data-live="...">` on the page into a living scene. The element keeps a still picture as its
 * background, which is all that shows without WebGL. Presentation only: nothing here touches the game.
 */
const stages = new Map<HTMLElement, { stage: Stage; name: string }>();
/** Building one is slow, so finished stages wait here for the next scene. */
const spare: Stage[] = [];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const aim = { x: 0, y: 0 };
const tilt: [number, number] = [0, 0];
let running = false;
let broken = false;

/** A living scene and the still picture it starts from. `label` is what it shows, for screen readers; empty if the words beside it say so. */
export const live = (name: string, still: string, cls = '', label = ''): string =>
  `<div class="live ${cls}" data-live="${name}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} style="background-image:url('${still}')"></div>`;

export function syncLive(root: ParentNode = document): void {
  for (const [el, s] of stages) if (!el.isConnected) { stages.delete(el); if (s.stage.rest() && spare.length < 2) spare.push(s.stage); else s.stage.destroy(); }
  if (broken) return;
  for (const el of root.querySelectorAll<HTMLElement>('[data-live]')) {
    const name = el.dataset.live ?? '';
    const old = stages.get(el);
    if (old?.name === name) continue;
    const spec = sceneOf(name, el.clientWidth > el.clientHeight * 0.72);
    if (!spec) continue;
    try {
      const stage = old?.stage ?? spare.pop() ?? new Stage();
      stages.set(el, { stage, name });
      if (!old) el.append(stage.canvas);
      stage.show(spec).then(() => { if (calm.matches) stage.draw(performance.now(), [0, 0], false); }).catch(() => undefined);
    } catch { broken = true; document.documentElement.classList.add('flat'); return; } // no WebGL: the still pictures stay
  }
  if (!running && stages.size > 0 && !calm.matches) { running = true; requestAnimationFrame(frame); }
}

function frame(now: number): void {
  if (stages.size === 0 || calm.matches) { running = false; still(); return; }
  requestAnimationFrame(frame);
  if (document.hidden) return;
  // A slow drift keeps the scene in depth even when nobody touches it.
  const gx = aim.x + Math.sin(now / 3400) * 0.28;
  const gy = aim.y + Math.sin(now / 4700) * 0.18;
  tilt[0] += (gx - tilt[0]) * 0.06;
  tilt[1] += (gy - tilt[1]) * 0.06;
  aim.x *= 0.995;
  aim.y *= 0.995;
  for (const [el, { stage }] of stages) {
    if (el.closest('[inert]')) continue; // covered by a sheet: resting saves the battery
    stage.draw(now, tilt, true);
  }
}

/** For players who ask for less motion: one unmoving picture, drawn only when something changes. */
const still = (): void => { if (calm.matches) for (const { stage } of stages.values()) stage.draw(performance.now(), [0, 0], false); };
window.addEventListener('resize', still);
calm.addEventListener('change', () => { still(); syncLive(); });

const clamp = (v: number): number => Math.max(-1, Math.min(1, v));
window.addEventListener('pointermove', (e) => { aim.x = clamp((e.clientX / innerWidth) * 2 - 1) * 0.9; aim.y = clamp((e.clientY / innerHeight) * 2 - 1) * 0.6; }, { passive: true });
let rest: [number, number] | null = null;
window.addEventListener('deviceorientation', (e) => {
  if (e.gamma === null || e.beta === null) return;
  rest ??= [e.gamma, e.beta];
  rest = [rest[0] + (e.gamma - rest[0]) * 0.01, rest[1] + (e.beta - rest[1]) * 0.01]; // however the phone is held becomes "straight"
  aim.x = clamp((e.gamma - rest[0]) / 18);
  aim.y = clamp((e.beta - rest[1]) / 18);
}, { passive: true });
