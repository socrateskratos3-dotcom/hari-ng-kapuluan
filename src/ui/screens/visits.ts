import type { ConsortId, Cost, Granted, KingdomView, ResourceId, TownId } from '../../application';
import { ART, PLACE_ART, buildingArt, townArt, townsfolkArt } from '../art';
import { button, icon, note } from '../components/parts';
import { CONSORT } from '../consort-text';
import { ITEM, RES, clock, num, rewardText } from '../text';
import { TOWNSFOLK } from '../visit-text';

type Visits = KingdomView['visits'];
type Person = Visits['people'][number];
const ORDER = Object.keys(TOWNSFOLK) as TownId[];
/** One painted townsperson, whole figure. Decorative: the name is always written beside it. */
export const townsperson = (id: TownId, cls = ''): string => {
  const i = ORDER.indexOf(id);
  return `<i class="tf ${cls}" aria-hidden="true" style="background-image:url('${townsfolkArt}');background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * 100}%"></i>`;
};
const hearts = (p: Person): string => {
  const n = Math.min(p.met, p.stories);
  return `<span class="hearts" role="img" aria-label="${n} of ${p.stories} stories heard">${'♥'.repeat(n)}<s>${'♥'.repeat(p.stories - n)}</s></span>`;
};
const walks = (v: Visits): string => `<div class="walks"><span>${'<i class="on"></i>'.repeat(v.left)}${'<i></i>'.repeat(v.max - v.left)}</span><b>${v.left} of ${v.max} walks</b>${v.nextSeconds > 0 ? `<small>One more in ${clock(v.nextSeconds)}</small>` : '<small>You are well rested</small>'}</div>`;

/** Where the next three people wait in the painted city: centre and foot, in percent. */
const SPOTS = [[50.5, 50], [34, 68.5], [66, 68.5]] as const;
export function peopleOut(v: KingdomView): string {
  const t = v.visits;
  if (!t.open || t.left === 0) return '';
  const her = t.woman;
  const hers = her ? `<button type="button" class="waits she" data-key="w-${her.id}" data-act="street:${her.id}" style="left:50%;top:60%;--z:60" aria-label="Talk with ${CONSORT[her.id].name}, ${CONSORT[her.id].role.toLowerCase()}"><i class="she-pic" style="background-image:url('${ART[her.id]}')"></i><em>${her.talk === 0 ? 'New' : '♥'}</em></button>` : '';
  return hers + t.people.filter((p) => p.outside).map((p, i) => {
    const [x, y] = SPOTS[i] ?? SPOTS[0];
    return `<button type="button" class="waits" data-key="w-${p.id}" data-act="visit:${p.id}" style="left:${x}%;top:${y}%;--z:${Math.round(y)}" aria-label="Talk with ${TOWNSFOLK[p.id].name}, ${TOWNSFOLK[p.id].work}">${townsperson(p.id)}<em>${p.met === 0 ? 'New' : '…'}</em></button>`;
  }).join('');
}

export function townSheet(v: KingdomView): [string, string] {
  const t = v.visits;
  if (!t.open) return ['Your people', `<p>Raise Bahay-Hari to level ${t.unlockKL}, and you will have time to walk through your town.</p>${button('See Bahay-Hari', 'building:bahayHari', { kind: 'primary', wide: true })}`];
  const card = (p: Person): string => `<button type="button" class="towny${p.outside ? ' out' : ''}${p.friend ? ' friend' : ''}" data-act="visit:${p.id}"${p.outside && t.left > 0 ? '' : ' disabled'}>${townsperson(p.id)}<b>${p.met > 0 || p.outside ? TOWNSFOLK[p.id].name : 'Someone new'}</b><small>${p.met > 0 || p.outside ? TOWNSFOLK[p.id].work : 'Not met yet'}</small>${hearts(p)}</button>`;
  const w = t.woman;
  const her = w ? `<button type="button" class="home-call" data-act="street:${w.id}"${t.left > 0 ? '' : ' disabled'}><span class="pics"><i style="background-image:url('${ART[w.id]}')"></i></span><span><b>${CONSORT[w.id].name}</b><small>${w.talk === 0 ? 'Someone you have not met' : `You have talked ${w.talk === 1 ? 'once' : 'twice'}`}</small></span></button>` : '';
  return ['Your people', `${walks(t)}${her}<h3>In the streets now</h3><div class="townies three-up">${t.people.filter((p) => p.outside).map(card).join('')}</div>
    <h3>Everyone else</h3><div class="townies three-up">${t.people.filter((p) => !p.outside).map(card).join('')}</div>
    <p class="sub">Each walk takes you to one person, with a small story and a gift. One walk comes back every ${t.everyHours} hours. Hear all ${t.people[0]?.stories ?? 3} stories of someone, and you win a friend, who has something special for you.</p>`];
}

/** What stands behind each person. */
const HOME: Record<TownId, string> = {
  uhay: buildingArt('palayan', 5), agos: buildingArt('tahanan', 5), laot: buildingArt('pantalan', 5), sigla: buildingArt('tahanan', 7), habi: PLACE_ART.family,
  magat: buildingArt('sanayan', 5), kidlat: buildingArt('tahanan', 5), dayo: PLACE_ART.market, pili: PLACE_ART.market, tukod: buildingArt('kahuyan', 5),
};
const stage = (id: TownId): string => `<div class="meeting"><div class="street" style="background-image:url('${townArt}')"></div><img class="home" src="${HOME[id]}" alt="">${townsperson(id, 'big')}<div class="name-tag"><b>${TOWNSFOLK[id].name}</b><small>${TOWNSFOLK[id].work}</small></div></div>`;
export function visitSheet(v: KingdomView, id: TownId): [string, string] {
  const p = v.visits.people.find((x) => x.id === id);
  const tale = p && TOWNSFOLK[id].tales[p.story];
  if (!p?.outside || !tale) return ['A walk in town', '<p>They have gone home for today.</p>'];
  const things = (o: Person['options'][number]): string => `<span class="costs">${(Object.entries(o.cost) as [ResourceId, number][]).map(([k, n]) => `<span class="cost${o.missing?.[k] ? ' short' : ''}">${icon(`r-${k}`, 16)}<b>−${num(n)}</b> ${RES[k][0]}</span>`).join('')}${gains(o.gain.resources)}${(Object.entries(o.gain.items) as [keyof typeof ITEM, number][]).map(([k, n]) => `<span class="cost"><b>+${n}</b> ${ITEM[k][n === 1 ? 0 : 1]}</span>`).join('')}</span>`;
  return ['A walk in town', `${stage(id)}<p class="told">${tale.line}</p>${v.visits.left > 0 ? '' : note('info', `You have walked enough for now. One more walk in ${clock(v.visits.nextSeconds)}.`)}
    <div class="choices">${p.options.map((o, i) => `<button type="button" class="choice" data-act="visit-choice:${id}:${p.story}:${i}"${o.missing || v.visits.left === 0 ? ' disabled' : ''}><b>${tale.says[i]?.[0] ?? ''}</b>${things(o)}</button>`).join('')}</div>`];
}
const gains = (c: Cost): string => (Object.entries(c) as [ResourceId, number][]).map(([k, n]) => `<span class="cost">${icon(`r-${k}`, 16)}<b>+${num(n)}</b> ${RES[k][0]}</span>`).join('');

export interface Visited { readonly id: TownId; readonly story: number; readonly option: number; readonly granted: Granted; readonly friend: Granted | null }
export function visitedSheet(v: KingdomView, r: Visited): [string, string] {
  const who = TOWNSFOLK[r.id];
  const p = v.visits.people.find((x) => x.id === r.id);
  const got = rewardText(r.granted);
  return [r.friend ? 'A new friend' : 'A walk in town', `${stage(r.id)}<p class="told">${who.tales[r.story]?.says[r.option]?.[1] ?? ''}</p>${p ? `<div class="row"><span>You and ${who.name}</span>${hearts(p)}</div>` : ''}
    ${note('good', got ? `You received ${got}.` : 'Your stores are full, but it was a good walk.')}${r.friend ? `<div class="panel befriend"><b>${who.name} is your friend now</b><p>${who.friend}</p>${rewardText(r.friend) ? `<b class="gold">${rewardText(r.friend)}</b>` : ''}</div>` : ''}
    ${v.visits.left > 0 ? button(`Walk on (${v.visits.left} left)`, 'people-out', { kind: 'primary', wide: true }) : `<p class="sub">You have walked enough for now. One more walk in ${clock(v.visits.nextSeconds)}.</p>`}${button('Go home', 'close', { wide: true })}`];
}

/** She stands in her own painting: it shows the town where he meets her. */
const herStage = (id: ConsortId): string => `<div class="meeting hers"><img src="${ART[id]}" alt="${CONSORT[id].alt}"><div class="name-tag"><b>${CONSORT[id].name}</b><small>${CONSORT[id].role}</small></div></div>`;
export function streetSheet(v: KingdomView, id: ConsortId): [string, string] {
  const w = v.visits.woman;
  const tale = w?.id === id ? CONSORT[id].street?.[w.talk] : undefined;
  if (!w || !tale) return ['A walk in town', '<p>She has gone home for today.</p>'];
  return ['A walk in town', `${herStage(id)}<p class="told">${tale.line}</p>${v.visits.left > 0 ? '' : note('info', `You have walked enough for now. One more walk in ${clock(v.visits.nextSeconds)}.`)}
    <div class="choices">${tale.says.map(([king], i) => `<button type="button" class="choice" data-act="street-choice:${id}:${w.talk}:${i}"${v.visits.left === 0 ? ' disabled' : ''}><b>${king}</b></button>`).join('')}</div>`];
}
export interface Met { readonly id: ConsortId; readonly talk: number; readonly option: number; readonly trust: number; readonly comes: boolean }
export function metSheet(v: KingdomView, m: Met): [string, string] {
  const { name, street } = CONSORT[m.id];
  return ['A walk in town', `${herStage(m.id)}<p class="told">${street?.[m.talk]?.says[m.option]?.[1] ?? ''}</p>${note('good', m.comes ? `${name} comes to your court. Her trust in you grew by ${m.trust}.` : `Her trust in you grew by ${m.trust}.`)}
    ${m.comes ? button('Welcome her', `person:${m.id}`, { kind: 'primary', wide: true }) : v.visits.left > 0 ? button(`Walk on (${v.visits.left} left)`, 'people-out', { kind: 'primary', wide: true }) : ''}${button('Go home', 'close', { wide: true })}`];
}
