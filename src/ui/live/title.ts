import { keyArt } from '../art';
import { live, syncLive } from './live';
import { play, wake } from './sound';

const KEY = 'hari-ng-kapuluan:entered';
/** The opening scene, once for each visit. The game is ready behind it; the tap also lets the browser play sound. */
export function openTitle(root: HTMLElement, logo: string): void {
  try { if (sessionStorage.getItem(KEY)) return; } catch { return; }
  const el = document.createElement('div');
  el.id = 'title';
  el.innerHTML = `${live('title', keyArt, 'hall')}${logo}<button type="button" class="begin">Tap to begin</button><p>Early test version</p>`;
  document.body.append(el);
  root.inert = true;
  syncLive(el);
  const begin = el.querySelector<HTMLButtonElement>('.begin');
  begin?.focus({ preventScroll: true });
  el.addEventListener('click', () => {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* it opens again next time */ }
    wake();
    window.setTimeout(() => play('gong'), 60);
    root.inert = false;
    el.classList.add('gone');
    window.setTimeout(() => { el.remove(); syncLive(root); }, 900);
  }, { once: true });
}
