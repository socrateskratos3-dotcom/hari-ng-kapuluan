import type { Cost, ResourceId, TroopType } from '../../application';
import { RES, TRP, num } from '../text';

export const icon = (id: string, size = 20, cls = ''): string =>
  `<svg class="ic ${cls}" width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
export const portrait = (id: string, cls = ''): string =>
  `<svg class="portrait ${cls}" viewBox="0 0 108 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#${id}" width="108" height="112"/></svg>`;
export const troopArt = (t: TroopType, cls = ''): string => portrait(TRP[t][2], cls);

export function button(label: string, act: string, o: { kind?: 'primary' | 'plain' | 'danger'; off?: boolean; wide?: boolean } = {}): string {
  return `<button type="button" class="btn ${o.kind ?? 'plain'}${o.wide ? ' wide' : ''}" data-act="${act}"${o.off ? ' disabled' : ''}>${label}</button>`;
}
export function costRow(cost: Cost, missing?: Cost | null): string {
  const cells = (Object.entries(cost) as [ResourceId, number][]).map(([k, v]) => {
    const short = missing?.[k] !== undefined;
    return `<span class="cost${short ? ' short' : ''}">${icon(`r-${k}`, 18)}<b>${num(v)}</b> ${RES[k][0]}${short ? '<span class="sr"> (not enough)</span>' : ''}</span>`;
  });
  return `<div class="costs">${cells.join('') || 'Free'}</div>`;
}
export const bar = (fraction: number, label: string, cls = ''): string =>
  `<div class="bar ${cls}" role="progressbar" aria-label="${label}" aria-valuenow="${Math.round(fraction * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${(fraction * 100).toFixed(1)}%"></i></div>`;
export const stars = (n: number, size = 18): string =>
  `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => icon('i-star', size, i <= n ? 'on' : 'off')).join('')}</span>`;
export const note = (kind: 'warn' | 'info' | 'good', text: string): string => `<p class="note ${kind}">${text}</p>`;
