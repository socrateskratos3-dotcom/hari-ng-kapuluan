import type { Cost, ResourceId, TroopType } from '../../application';
import { TROOP_ART } from '../art';
import { RES, num } from '../text';

export const icon = (id: string, size = 20, cls = ''): string =>
  `<svg class="ic ${cls}" width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
/** Decorative: the troop's name is always written beside it. */
export const troopArt = (t: TroopType): string => `<img class="portrait ${t}" src="${TROOP_ART[t]}" alt="" decoding="async">`;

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

/** Text from outside the game, such as an email address, made safe to show. */
export const plain = (s: string): string => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
