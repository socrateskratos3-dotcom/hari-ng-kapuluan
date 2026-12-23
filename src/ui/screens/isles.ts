import type { Explored, Granted, IsleId, KingdomView } from '../../application';
import { isleArt, painting } from '../art';
import { bar, button, note } from '../components/parts';
import { ISLE, ISLE_TALE } from '../isle-text';
import { gameIcon } from '../live/icons';
import { ATTR, HERO, clock, rewardText } from '../text';

type Isles = KingdomView['isles'];
type One = Isles['list'][number];
export type IsleNews = { readonly step: Explored; readonly nth: number } | { readonly tale: string; readonly granted: Granted; readonly whole: Granted | null };
const baon = (s: Isles): string => `<div class="baon" aria-label="${s.baon} of ${s.max} baon">${gameIcon('palay', 30)}<b>${s.baon} / ${s.max}</b><small>Baon${s.baon < s.max ? ` · one more in ${clock(s.nextSeconds)}` : ' · your bag is full'}</small></div>`;

export function islesSheet(v: KingdomView): [string, string] {
  const s = v.isles;
  return ['Unknown islands', `<p>Beyond your harbor lie islands that no map agrees on. Send a hero ahead, and lift the mist step by step.</p>${baon(s)}<div class="isles">${s.list.map((i) => {
    const t = ISLE[i.id];
    return `<button type="button" class="isle-card${i.open ? '' : ' cold'}${i.whole ? ' whole' : ''}" data-act="isle:${i.id}"${i.open ? '' : ' disabled'}><i style="background-image:url('${isleArt(i.id)}')"></i><span><b>${i.open ? t.name : 'Somewhere in the mist'}</b><small>${i.open ? t.gloss : `Your boats can go there at Kingdom Level ${i.unlockKL}`}</small>${i.open ? i.whole ? '<small class="gold">All of it is on your map</small>' : `<small>${i.done} of ${i.places} places</small>${bar(i.done / i.places, 'Explored')}` : ''}</span></button>`;
  }).join('')}</div><p class="sub">Each new place needs one baon, a packed meal. One comes back every ${s.everyMinutes} minutes.</p>`];
}

const FACE: Readonly<Partial<Record<NonNullable<One['tiles'][number]['place']>, string>>> = { tale: gameIcon('sash', 38), battle: gameIcon('swords', 42), chief: gameIcon('swords', 50) };
const WAITS: Readonly<Partial<Record<NonNullable<One['tiles'][number]['place']>, string>>> = { tale: 'Someone is here', battle: 'A battle waits here', chief: 'Their chief is here' };
/** Every cloud looks a little different. */
const puff = (k: number): string => `--px:${((k * 37) % 70) - 60}%;--py:${((k * 53) % 80) - 30}%;--pw:${130 + ((k * 29) % 90)}%;--pd:-${(k * 17) % 13}s`;
function map(s: Isles, i: One): string {
  const w = 100 / i.columns;
  const h = 100 / (i.tiles.length / i.columns);
  const at = (k: number): string => `left:${(k % i.columns) * w}%;top:${Math.floor(k / i.columns) * h}%;width:${w}%;height:${h}%`;
  const tiles = i.tiles.map((t, k) => {
    const mist = `<i class="mist${t.clear ? ' gone' : ''}" data-key="m${k}" style="${at(k)};${puff(k)}"></i>`;
    if (t.waiting) return `${mist}<button type="button" class="stop waits${t.place === 'chief' ? ' chief' : ''}" data-key="t${k}" style="${at(k)}" data-act="isle-go:${i.id}:${k}" aria-label="${WAITS[t.place!] ?? ''}">${FACE[t.place!] ?? ''}</button>`;
    if (t.reach) return `${mist}<button type="button" class="stop reach" data-key="t${k}" style="${at(k)}" data-act="isle-step:${i.id}:${k}" aria-label="Explore, row ${Math.floor(k / i.columns) + 1}, column ${(k % i.columns) + 1}"${s.baon < 1 ? ' disabled' : ''}><b>?</b></button>`;
    return `${mist}${t.done && k !== i.at && t.place !== 'landing' ? `<i class="trail" data-key="t${k}" style="${at(k)}"></i>` : ''}`;
  }).join('');
  return `<div class="isle-map" data-key="map-${i.id}"><div class="ground" data-key="ground" style="background-image:url('${isleArt(i.id)}')"></div>${tiles}<button type="button" class="ahead" data-key="ahead" style="${at(i.at)}" data-act="isle-guide" aria-label="${HERO[s.guide]} is your guide. Choose another.">${painting(s.guide)}</button></div>`;
}
/** What was just found, under the map. */
function told(i: One, news: IsleNews | null): string {
  const t = ISLE[i.id];
  if (!news) return `<p class="animal-said">${i.whole ? t.end : i.done === 0 ? t.rumor : 'Tap a glowing place beside your guide to explore it.'}</p>`;
  const whole = news && ('step' in news ? news.step.whole : news.whole);
  const line = 'tale' in news ? `<p class="animal-said">${news.tale}</p>${note('good', `You received ${rewardText(news.granted) || 'nothing, for your stores are full'}.`)}`
    : news.step.granted ? `<p class="animal-said">${t.finds[news.nth % t.finds.length]}</p>${note('good', `You found ${rewardText(news.step.granted) || 'more than your stores can hold'}.`)}`
      : `<p class="animal-said">${t.paths[news.nth % t.paths.length]}</p>`;
  return `${line}${whole ? `<div class="panel befriend"><b>The whole island is on your map</b><p>${t.end}</p><b class="gold">${rewardText(whole)}</b></div>` : ''}`;
}
export function isleSheet(v: KingdomView, id: IsleId, news: IsleNews | null): [string, string] {
  const i = v.isles.list.find((x) => x.id === id);
  if (!i?.open) return ['Unknown islands', ''];
  const next = i.tiles.some((t) => t.waiting);
  return [ISLE[id].name, `${map(v.isles, i)}<div aria-live="polite">${told(i, news)}</div>${baon(v.isles)}
    <div class="row"><span>${i.done} of ${i.places} places${next ? ' · something waits for you' : ''}</span></div>${bar(i.done / i.places, 'Explored')}
    <div class="guides"><button type="button" data-act="isle-guide">${painting(v.isles.guide)}<span><b>${HERO[v.isles.guide]} goes ahead</b><small>Tap to send another hero</small></span></button></div>`];
}

export function isleTaleSheet(v: KingdomView, id: IsleId, tile: number): [string, string] {
  const t = v.isles.list.find((x) => x.id === id)?.tiles[tile]?.tale;
  if (!t) return [ISLE[id].name, '<p>It is quiet here now.</p>'];
  const w = ISLE_TALE[t.tale];
  const g = v.isles.guide;
  return [w.title, `<div class="isle-scene" style="background-image:url('${isleArt(id)}');background-position:${(tile % 5) * 25}% ${Math.floor(tile / 5) * 16.7}%">${painting(g, 'large')}</div><p class="told">${w.line}</p>
    <div class="choices">${t.options.map((o, k) => `<button type="button" class="choice" data-act="isle-tale:${id}:${tile}:${k}"${o.able ? '' : ' disabled'}><b>${w.says[k as 0 | 1][0]}</b><span class="costs">${o.need ? `<span class="cost${o.able ? '' : ' short'}">Needs ${ATTR[o.need.attribute]} ${o.need.value} · ${HERO[g]} has ${v.isles.attributes[o.need.attribute]}</span>` : ''}<span class="cost">${rewardText(o.reward)}</span></span></button>`).join('')}</div>
    ${t.options.some((o) => !o.able) ? button('Send another hero', 'isle-guide', { wide: true }) : ''}`];
}
export function isleGuideSheet(v: KingdomView): [string, string] {
  const list = [...v.heroes].filter((h) => h.joined).sort((a, b) => Object.values(b.attributes).reduce((x, y) => x + y, 0) - Object.values(a.attributes).reduce((x, y) => x + y, 0));
  return ['Who goes ahead?', `<p>Your guide meets everyone on the islands. Some things only a strong, quick or wise hero can do.</p><div class="guides">${list.map((h) => `<button type="button" aria-pressed="${h.id === v.isles.guide}" data-act="isle-send:${h.id}">${painting(h.id)}<span><b>${HERO[h.id]}</b><span class="five">${(Object.keys(ATTR) as (keyof typeof ATTR)[]).map((k) => `<span><small>${ATTR[k]}</small>${Math.round(h.attributes[k])}</span>`).join('')}</span></span></button>`).join('')}</div>`];
}
export const isleReady = (v: KingdomView): boolean => v.isles.list.some((i) => i.open && !i.whole && (v.isles.baon > 0 || i.tiles.some((t) => t.waiting && t.place === 'tale')));
