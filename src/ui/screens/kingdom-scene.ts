import type { GameBuildingId, KingdomView, LookId } from '../../application';
import { LOOK_ART, PLACE_ART, STALL_ART, buildingArt, letterArt, stewardArt, townArt, walkersArt } from '../art';
import { icon } from '../components/parts';
import { live } from '../live/live';
import { isleReady } from './isles';
import { animalsOpen, animalsWait } from './animals';
import { gameIcon } from '../live/icons';
import { BLD, clock } from '../text';
import { waiting } from './steward';
import { unread } from './mail';
import { peopleOut, townsperson } from './visits';

type Spot = readonly [x: number, foot: number, width: number];
/** Where each building stands in the painted city: centre, foot and width, in percent of the picture. Nearer is larger. */
const PLACE: Record<GameBuildingId, Spot> = {
  bahayHari: [50, 28.5, 19], minahan: [12, 25, 11.5], pantalan: [92, 45, 15], bulwagan: [41.3, 57, 13], kahuyan: [7.6, 80, 13],
  tahanan: [23.7, 57, 13], palayan: [6.5, 50, 13], kamalig: [59.6, 57, 11.5], sanayan: [20, 80, 15], pandayan: [61.5, 81, 14],
};
/** The other parts of the game, on the plots between the buildings. */
const DOORS = [
  { act: 'tab:consorts', name: 'Family house', art: PLACE_ART.family, spot: [35, 27.5, 10.5] },
  { act: 'tab:heroes', name: 'Heroes’ hall', art: PLACE_ART.heroes, spot: [65.3, 27.5, 11] },
  { act: 'neighbors', name: 'Market', art: PLACE_ART.market, spot: [76, 57, 13] },
  { act: 'arena', name: 'Arena', art: PLACE_ART.arena, spot: [41, 80, 14] },
  { act: 'samahan', name: 'Samahan', art: PLACE_ART.samahan, spot: [61.5, 41.5, 11] },
  { act: 'tower', name: 'Watchtower', art: PLACE_ART.tower, spot: [82.5, 80, 8] },
] as const;
/** The roads people walk: from, to, height of the road, seconds one way, and which of the ten townspeople. */
const WALKS = [
  [30, 72, 61.5, 38, 0], [38, 66, 40, 27, 7], [16, 50, 83.5, 34, 1], [52, 88, 83.5, 36, 9], [44, 80, 63, 33, 8], [20, 46, 62.5, 26, 6],
  [34, 60, 41.5, 30, 5], [80, 86, 45, 15, 2], [55, 73, 85, 24, 4], [27, 55, 85, 29, 3], [48, 70, 61, 22, 5], [30, 45, 41, 19, 8],
] as const;

/** Where the things from the Perlas shop stand. */
export const SPOTS: Readonly<Partial<Record<LookId, readonly Spot[]>>> = {
  decorHardin: [[50, 45, 8.5]], decorSulo: [[43.6, 38.5, 2.6], [56.8, 38.5, 2.6]], decorBangka: [[42, 92.5, 9.5]], decorArko: [[50.4, 74, 7.5]],
};
const at = ([x, foot, width]: Spot): string => `left:${x - width / 2}%;bottom:${100 - foot}%;width:${width}%;--z:${Math.round(foot)}`;

/** The light over the city, from the hour on the player's own clock. */
const light = (hour: number): string => (hour >= 19 || hour < 5 ? 'night' : hour >= 17 || hour < 7 ? 'dusk' : 'day');

export function kingdomScene(v: KingdomView, online: boolean, hour: number, calling = false): string {
  const plots = v.buildings.map((b) => {
    const [name, gloss] = BLD[b.id];
    const can = b.next && !b.next.refusal;
    const busy = b.secondsLeft !== null;
    const state = b.secondsLeft !== null ? `<em>${clock(b.secondsLeft)}</em>` : b.level > 0 ? `<em>${b.level}</em>` : '<em>+</em>';
    const spoken = busy ? 'being built' : b.level > 0 ? `level ${b.level}` : 'not built';
    const art = b.level > 0 || busy ? `<img src="${buildingArt(b.id, b.level)}" alt="" draggable="false">` : '<i></i>';
    return `<button type="button" data-key="${b.id}" class="plot${can ? ' can' : ''}${busy ? ' busy' : ''}${b.level === 0 ? ' ghost' : ''}" data-act="building:${b.id}"
      style="${at(PLACE[b.id])}" aria-label="${name}, ${gloss}, ${spoken}${can ? ', ready to improve' : ''}">${art}<span>${name}${state}</span></button>`;
  }).join('');
  const open = DOORS.filter((d) => ((d.act !== 'arena' && d.act !== 'samahan') || online) && (d.act !== 'tower' || v.challenges.tower.open));
  const doors = open.map((d) => `<button type="button" data-key="${d.act}" class="plot city-door${d.act === 'samahan' && calling ? ' can' : ''}" data-act="${d.act}" style="${at(d.spot)}"><img src="${d.art}" alt="" draggable="false"><span>${d.name}</span></button>`).join('');
  const garden = animalsOpen(v) ? `<button type="button" data-key="animals" class="plot city-door${animalsWait(v) ? ' can' : ''}" data-act="animals" style="${at([89, 63, 6.5])}"><img src="${PLACE_ART.animals}" alt="" draggable="false"><span>Animals</span></button>` : '';
  const boat = v.isles.list.some((i) => i.open) ? `<button type="button" data-key="isles" class="plot city-door${isleReady(v) ? ' can' : ''}" data-act="isles" style="${at([90, 32, 11])}"><img src="${PLACE_ART.isles}" alt="" draggable="false"><span>Islands</span></button>` : '';
  const shop = `<button type="button" data-key="shop" class="plot city-door" data-act="shop" style="${at([38.5, 42, 9])}"><img src="${STALL_ART}" alt="" draggable="false"><span>Perlas shop</span></button>`;
  const set = v.shop.filter((x) => x.on && SPOTS[x.id]).flatMap((x) => SPOTS[x.id]!.map((s, i) => `<img class="set ${x.id}" data-key="${x.id}${i}" src="${LOOK_ART[x.id]}" alt="" draggable="false" style="${at(s)};z-index:${Math.round(s[1])}">`)).join('');
  const lamps = [...v.buildings.filter((b) => b.level > 0).map((b) => PLACE[b.id]), ...open.map((d): Spot => d.spot), ...(v.shop.some((x) => x.id === 'decorSulo' && x.on) ? SPOTS.decorSulo!.map(([x, foot]): Spot => [x, foot - 6, 6]) : [])]
    .map(([x, foot, w]) => `<i style="left:${x - w * 0.6}%;top:${foot - w * 1.1}%;width:${w * 1.2}%"></i>`).join('');
  // A bigger kingdom has more people on its roads.
  const folk = WALKS.slice(0, 4 + Math.min(8, v.kingdomLevel * 2)).map(([a, b, y, time, who], i) =>
    `<div class="walk" style="left:${a}%;width:${b - a}%;top:${y}%;z-index:${Math.round(y)};--t:${time * 2}s;--d:${-i * 7}s;--s:${(0.55 + y / 140).toFixed(2)}"><i style="background-image:url('${walkersArt}');background-position:${(who * 100) / 9}% 0"></i></div>`).join('');
  const calls = waiting(v).length;
  return `<div class="city-frame" data-key="city-frame"><div class="city" data-key="city"><div class="scene" data-key="scene">${live('town', townArt, 'land')}${plots}${doors}${garden}${boat}${shop}<div data-key="set" aria-hidden="true">${set}</div><div data-key="people">${peopleOut(v)}</div><div class="folk-on-roads" data-key="folk" aria-hidden="true">${folk}</div><div class="sky ${light(hour)}" data-key="sky" aria-hidden="true">${light(hour) === 'day' ? '' : lamps}</div></div></div>
    <div class="rail"><button type="button" data-act="steward"${calls > 0 ? ' class="calls"' : ''}><img src="${stewardArt}" alt=""><b>Steward</b>${calls > 0 ? `<em>${calls}</em>` : ''}</button><button type="button" data-act="bag">${gameIcon('chest', 46)}<b>Bag</b></button><button type="button" data-act="mail"${unread(v) > 0 ? ' class="calls"' : ''}><img src="${letterArt}" alt=""><b>Letters</b>${unread(v) > 0 ? `<em>${unread(v)}</em>` : ''}</button></div>
    ${v.visits.open ? `<button type="button" class="strolls${v.visits.left > 0 ? ' calls' : ''}" data-act="people-out">${townsperson('dayo')}<span><b>Your people</b><small>${v.visits.left > 0 ? `${v.visits.left} of ${v.visits.max} walks` : clock(v.visits.nextSeconds)}</small></span></button>` : ''}
    <button type="button" class="look left" data-act="look:-1" aria-label="Look left">${icon('i-back', 22)}</button><button type="button" class="look right" data-act="look:1" aria-label="Look right">${icon('i-back', 22)}</button>
    <button type="button" class="gate" data-act="tab:campaign"><span>${gameIcon('swords', 26)}Campaign</span></button></div>`;
}
