import type { ConsortId, Cost, DateId, GiftId, KingdomView, Parting, ResourceId, Scene, Taste } from '../../application';
import { ART, DATE_ART } from '../art';
import { bar, button, icon, note } from '../components/parts';
import { CONSORT } from '../consort-text';
import { FAMILY, GIFT, MOMENT, PLACE, TASTE } from '../family-text';
import { gameIcon, type GameIcon } from '../live/icons';
import { live } from '../live/live';
import { APT, RES, clock, num } from '../text';
import { heirsSection } from './heirs';
import { card, showcase } from './showcase';

type Bond = KingdomView['consorts'][ConsortId];
export const CONSORTS = Object.keys(CONSORT) as ConsortId[];
/** The clothes she wears today. */
export const looks = (v: KingdomView, id: ConsortId): ConsortId | `${ConsortId}Fest` => (v.consorts[id].festival ? `${id}Fest` : id);

const heart = (level: number): string => `<i class="hearts" role="img" aria-label="Bond level ${level}">♥ ${level}</i>`;
const price = (c: Cost, sign = ''): string => (Object.entries(c) as [ResourceId, number][]).map(([k, n]) => `<span class="cost">${icon(`r-${k}`, 16)}<b>${sign}${num(n)}</b> ${RES[k][0]}</span>`).join('');
const bondBar = (c: Bond): string => `<div class="bond"><span class="heart">♥<b>${c.bond.level}</b></span><div><div class="row"><b class="gold">Bond level ${c.bond.level}</b><span>${c.bond.next === null ? 'The closest there is' : `${num(c.bond.points)} / ${num(c.bond.next)}`}</span></div>${bar(c.bond.next === null ? 1 : (c.bond.points - c.bond.from) / (c.bond.next - c.bond.from), 'Bond')}</div></div>`;
const deed = (act: string, art: GameIcon, name: string, about: string, off: boolean, calls = false): string =>
  `<button type="button" class="deed${calls ? ' calls' : ''}" data-act="${act}"${off ? ' disabled' : ''}>${gameIcon(art, 46)}<b>${name}</b><small>${about}</small></button>`;
const knows = (c: Bond): string => {
  const known = c.gifts.list.filter((g) => g.taste !== null && g.taste !== 'plain');
  return known.length === 0 ? '<p class="sub">Listen to her, and you will learn which gifts she loves.</p>' : `<p class="sub">${known.map((g) => `${GIFT[g.id][0]}: ${TASTE[g.taste!].toLowerCase()}`).join('. ')}.</p>`;
};
/** What the next bond levels bring. */
function ahead(v: KingdomView, c: Bond): string {
  const r = v.familyRules;
  const next = [
    ...c.dates.places.filter((p) => !p.unlocked).map((p) => [p.level, PLACE[p.id][0]] as const),
    ...(c.talk && !c.talk.open ? [[c.talk.level, 'She tells you something nobody else knows'] as const] : []),
    ...(c.canDress ? [] : [[r.festivalLevel, 'Her festival clothes'] as const]),
  ].sort((a, b) => a[0] - b[0]);
  return `<div class="panel"><b class="gold">Growing closer</b>${next.map(([n, what]) => `<div class="row"><span>${what}</span><b>♥ ${n}</b></div>`).join('')}<p class="sub">Meals, gifts, evenings out and her story all raise your bond. As consort, each level adds ${Math.round(c.bond.perLevel * 1000) / 10}% to her bonus.</p></div>`;
}

function momentCard(v: KingdomView): string {
  const m = v.moment;
  if (!m) return note('info', 'When someone becomes your consort, life at home begins. Small moments will wait for you here.');
  const t = MOMENT[m.id];
  if (m.waitSeconds > 0) return `<p class="sub">Home is quiet. Something new in ${clock(m.waitSeconds)}.</p>`;
  return `<button type="button" class="home-call" data-act="moment"><span class="pics">${showFace(v, m.her)}${m.other ? showFace(v, m.other) : ''}</span><span><b>${t?.title ?? ''}</b><small>Something is happening at home</small></span></button>`;
}
const showFace = (v: KingdomView, id: ConsortId): string => `<i style="background-image:url('${ART[looks(v, id)]}')"></i>`;

export const familyScreen = (v: KingdomView): string => `<div class="head"><h2>Family</h2></div><div class="body">${momentCard(v)}<h3>Consorts</h3><div class="people-grid">${CONSORTS.map((id) => { const c = v.consorts[id]; return card(id, CONSORT[id].name, c.arrived ? `${trustWord(c)}<br>${heart(c.bond.level)}` : `Comes after Stage ${c.arrivesAfterStage}`, 'love', !c.arrived, looks(v, id)); }).join('')}</div><p class="sub">Every consort is an adult who comes to court by her own choice, with her own work and goals.</p>${heirsSection(v)}</div>`;

export const trustWord = (c: Bond): string => (c.status === 'consort' ? 'Your consort' : c.status === 'friend' ? 'Your friend and counselor'
  : c.trust < 12 ? 'Curious about you' : c.trust < 35 ? 'Beginning to trust you' : 'Trusts you');
const trustBar = (c: Bond): string => `<div class="panel"><div class="row"><b class="gold">${trustWord(c)}</b><span>Trust ${c.trust}</span></div>${bar(c.trust / c.maxTrust, 'Trust')}</div>`;

export function consortSheet(v: KingdomView, id: ConsortId): [string, string] {
  const c = v.consorts[id];
  const t = CONSORT[id];
  if (!c.arrived) return [t.name, `${showcase(looks(v, id), 'love', t.alt)}<p class="sub">Age ${c.age} · ${t.role.toLowerCase()}</p><p>${t.about}</p>${note('info', `The road to your court is not safe yet. Win Stage ${c.arrivesAfterStage}, and she will come.`)}`];
  const n = c.needs;
  const need = !n ? '' : n.stage !== undefined ? `Win Stage ${n.stage}, and she will want to talk about it.`
    : n.judged !== undefined ? `Give ${n.judged} judgments in the throne room. She is watching how you rule.` : 'She would like to know you better first. Share a meal with her.';
  const busy = c.waitSeconds > 0;
  const talk = c.scene && !n && !busy;
  const d = c.dates;
  const told = c.scene === null;
  const soon = (s: number): string => `In ${clock(s)}`;
  const deeds = [
    deed(`talk:${id}`, 'flower', c.status === 'friend' ? 'Our future' : 'Her story', talk ? 'She is waiting' : told ? 'All told' : busy ? soon(c.waitSeconds) : 'Not yet', !talk, !!talk),
    deed(`meal:${id}`, 'palay', 'Share a meal', busy ? soon(c.waitSeconds) : `${num(c.meal.palay)} Palay`, busy || !c.meal.affordable),
    deed(`dates:${id}`, 'boat', 'Go out', !d.open ? `After ${v.familyRules.datesAfterScenes} scenes` : d.waitSeconds > 0 ? soon(d.waitSeconds) : 'Choose a place', !d.open || d.waitSeconds > 0),
    deed(`gifts:${id}`, 'chest', 'Give a gift', c.gifts.waitSeconds > 0 ? soon(c.gifts.waitSeconds) : 'Six to choose from', c.gifts.waitSeconds > 0),
  ].join('');
  const secret = c.talk;
  return [t.name, `${showcase(looks(v, id), 'love', t.alt)}<p class="sub">Age ${c.age} · ${t.role.toLowerCase()}</p>${bondBar(c)}
    ${talk ? note('info', c.status === 'friend' ? 'She has thought about what you said. You can ask again.' : 'She has something to tell you.') : need && !busy ? note('info', need) : ''}<div class="deeds">${deeds}</div>
    ${secret?.open ? `<div class="panel secret"><b class="gold">She wants to tell you something</b><p>She has told nobody else.</p>${button('Listen', `secret:${id}`, { kind: 'primary', wide: true })}</div>` : ''}
    ${c.canDress ? `<div class="panel row"><span><b class="gold">Festival clothes</b><br><small>${c.festival ? 'She is wearing them now.' : 'She will wear them if you ask.'}</small></span>${button(c.festival ? 'Everyday' : 'Festival', `dress:${id}:${c.festival ? '0' : '1'}`)}</div>` : ''}
    ${c.status === 'consort' ? note('good', t.work(Math.round(c.bonus * 1000) / 10)) : ''}
    <div class="panel"><b class="gold">About her</b><p>${t.about}</p>${knows(c)}</div>${trustBar(c)}${ahead(v, c)}`];
}

/** Which exchange a conversation has reached, or null if it has ended. */
export const exchangeAt = (scene: Scene, path: readonly number[]): number | null =>
  path.reduce<number | null>((at, i) => (at === null ? null : scene.exchanges[at]?.[i]?.next ?? null), 0);

export function talkSheet(v: KingdomView, id: ConsortId, scene: Scene, path: readonly number[]): [string, string] {
  const x = CONSORT[id].scenes[scene.id]?.[exchangeAt(scene, path) ?? 0];
  const other = CONSORTS.find((o) => o !== id && v.consorts[o].status === 'consort');
  return [CONSORT[id].name, `${showcase(looks(v, id), 'love')}<blockquote>${(other && x?.withAnother?.replace('{other}', CONSORT[other].name)) || (x?.line ?? '')}</blockquote>${(x?.says ?? []).map(([king], i) => button(king, `say:${i}`, { wide: true })).join('')}`];
}

export interface Farewell { readonly id: ConsortId; readonly words: string; readonly spoken: boolean; readonly trust: number; readonly parting: Parting | 'meal' }
/** Her words at the end of a conversation. */
export function closingWords(id: ConsortId, scene: Scene, path: readonly number[], parting: Parting): string {
  if (parting === 'notYet') return CONSORT[id].notYet;
  const at = exchangeAt(scene, path.slice(0, -1)) ?? 0;
  return CONSORT[id].scenes[scene.id]?.[at]?.says[path.at(-1) ?? 0]?.[1] ?? '';
}
export const mealWords = (id: ConsortId, count: number): string => CONSORT[id].meals[count % CONSORT[id].meals.length] ?? '';

export function farewellSheet(v: KingdomView, f: Farewell): [string, string] {
  const feeling = f.parting === 'consort' ? `${CONSORT[f.id].name} is now your consort.` : f.trust > 0 ? `Her trust in you grew by ${f.trust}.` : f.trust < 0 ? `Her trust in you fell by ${-f.trust}.` : '';
  return [f.parting === 'meal' ? 'An evening together' : CONSORT[f.id].name, `${showcase(looks(v, f.id), 'love')}${f.spoken ? `<blockquote>${f.words}</blockquote>` : `<p>${f.words}</p>`}
    ${feeling ? note(f.trust < 0 ? 'warn' : 'good', feeling) : ''}${trustBar(v.consorts[f.id])}${button('Farewell for now', 'close', { kind: 'primary', wide: true })}`];
}


export function datesSheet(v: KingdomView, id: ConsortId): [string, string] {
  const c = v.consorts[id];
  const places = c.dates.places.map((p) => `<button type="button" class="outing" data-act="date:${id}:${p.id}" style="background-image:url('${DATE_ART[p.id]}')"${p.unlocked && p.affordable ? '' : ' disabled'}><span><b>${PLACE[p.id][0]}</b><small>${p.unlocked ? PLACE[p.id][1] : `Bond level ${p.level}`}</small>${p.unlocked ? `<span class="costs">${price(p.cost)}</span>` : ''}</span></button>`).join('');
  return ['An evening out', `<p>Where will you take ${CONSORT[id].name}?</p><div class="outings">${places}</div><p class="sub">You can go out together once every ${v.familyRules.dateEveryHours} hours. What you say matters.</p>`];
}
const eveningScene = (v: KingdomView, id: ConsortId, place: DateId): string => live(`date|${place}|${looks(v, id)}`, DATE_ART[place], 'showcase evening', `${CONSORT[id].name}: ${PLACE[place][0]}`);
export function dateSheet(v: KingdomView, id: ConsortId, place: DateId, evening: number): [string, string] {
  const e = FAMILY[id].dates[place][evening];
  return [PLACE[place][0], `${eveningScene(v, id, place)}<blockquote>${e?.line ?? ''}</blockquote>${(e?.says ?? []).map(([king], i) => button(king, `answer:${i}`, { wide: true })).join('')}`];
}

/** Something shared: where, what was said, and how much closer it brought them. */
export interface Shared { readonly id: ConsortId; readonly title: string; readonly words: string; readonly spoken: boolean; readonly bond: number; readonly feeling: string; readonly place?: DateId }
export const eveningWords = (id: ConsortId, place: DateId, evening: number, answer: number): string => FAMILY[id].dates[place][evening]?.says[answer]?.[1] ?? '';
export const LIKED = ['An evening out, all the same.', 'She enjoyed that.', 'She will remember this evening.'] as const;
export const giftWords = (id: ConsortId, taste: Taste): string => FAMILY[id].gifts[taste];
export const secretWords = (id: ConsortId, index: number): readonly [string, string] => FAMILY[id].talks[index] ?? ['', ''];
export function sharedSheet(v: KingdomView, s: Shared): [string, string] {
  return [s.title, `${s.place ? eveningScene(v, s.id, s.place) : showcase(looks(v, s.id), 'love')}${s.spoken ? `<blockquote>${s.words}</blockquote>` : `<p class="told">${s.words}</p>`}
    ${note('good', `${s.feeling}${s.bond > 0 ? ` Bond +${s.bond}.` : ''}`)}${bondBar(v.consorts[s.id])}${button(s.place ? 'Good night' : 'Back', 'close', { kind: 'primary', wide: true })}`];
}

const GIFT_ICON: Readonly<Record<GiftId, GameIcon>> = { garland: 'flower', sweets: 'palay', cloth: 'sash', carving: 'kahoy', pearl: 'ginto', song: 'gong' };
export function giftsSheet(v: KingdomView, id: ConsortId): [string, string] {
  const c = v.consorts[id];
  const best = c.gifts.list.some((g) => g.taste === 'love');
  return ['Give a gift', `<p>${best ? `You know what ${CONSORT[id].name} loves.` : `What would ${CONSORT[id].name} love? She may have told you already.`}</p><div class="presents">${c.gifts.list.map((g) => `<button type="button" class="deed${g.taste === 'love' ? ' loved' : ''}" data-act="offer:${id}:${g.id}"${g.affordable && c.gifts.waitSeconds === 0 ? '' : ' disabled'}>${gameIcon(GIFT_ICON[g.id], 52)}<b>${GIFT[g.id][0]}</b><small>${g.taste ? TASTE[g.taste] : GIFT[g.id][1]}</small><span class="costs">${price(g.cost)}</span></button>`).join('')}</div><p class="sub">You can give one gift every ${v.familyRules.giftEveryHours} hours.</p>`];
}

/** Puts names into the words of a moment. */
export const momentWords = (m: NonNullable<KingdomView['moment']>, words: string): string =>
  words.replaceAll('{her}', CONSORT[m.her].name).replaceAll('{other}', m.other ? CONSORT[m.other].name : '').replaceAll('{heir}', m.heir ?? '');
export function momentSheet(v: KingdomView): [string, string] {
  const m = v.moment;
  const t = m && MOMENT[m.id];
  if (!m || !t || m.waitSeconds > 0) return ['At home', '<p>Home is quiet.</p>'];
  const effect = (o: (typeof m.options)[number]): string => `<span class="costs">${o.cost ? price(o.cost, '−') : ''}${o.gain ? price(o.gain, '+') : ''}<span class="cost">♥ +${o.bond}</span>${o.aptitude ? `<span class="cost"><b>+1</b> ${APT[o.aptitude][0]} for ${m.heir ?? ''}</span>` : ''}</span>`;
  return [t.title, `${showcase(looks(v, m.her), 'love')}<p class="told">${momentWords(m, t.line)}</p><div class="choices">${m.options.map((o, i) => `<button type="button" class="choice" data-act="moment-choice:${m.id}:${i}"${o.affordable ? '' : ' disabled'}><b>${momentWords(m, t.options[i]?.[0] ?? '')}</b>${effect(o)}</button>`).join('')}</div>`];
}
