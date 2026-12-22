import type { ConsortId } from '../../content/court/consorts';
import type { DateId, GiftId, Moment, Taste } from '../../content/court/family';
import type { ResourceId } from '../../content/economy/types';
import type { GameRules } from '../../content/game/types';
import { trySpend } from '../economy/rates';
import { arrived, bondLevel } from './consorts';
import { countGift } from './festival';
import { earn, shortfall, type Bond, type GameState, type Outcome, type Refusal } from './state';

const LOCKED: Refusal = { ok: false, code: 'STORY_LOCKED' };
const NOT_NOW: Refusal = { ok: false, code: 'NOT_FREE_TO_MEET' };
type Amounts = Partial<Readonly<Record<ResourceId, number>>>;

const wait = (last: number | null, every: number, now: number): number => (last === null ? 0 : Math.max(0, last + every - now));
export const dateIn = (rules: GameRules, s: GameState, id: ConsortId, now: number): number => wait(s.consorts[id].lastDateUtcMs, rules.family.dateEveryMs, now);
export const giftIn = (rules: GameRules, s: GameState, id: ConsortId, now: number): number => wait(s.consorts[id].lastGiftUtcMs, rules.family.giftEveryMs, now);
export const datesOpen = (rules: GameRules, s: GameState, id: ConsortId): boolean => arrived(rules, s, id) && s.consorts[id].scenes >= rules.family.datesAfterScenes;
/** Which evening happens next: they take turns, so two dates in a row are never the same. */
export const eveningOf = (rules: GameRules, s: GameState, id: ConsortId, place: DateId): number => s.consorts[id].dates % rules.family.answers[id][place].length;
export const tasteOf = (rules: GameRules, id: ConsortId, gift: GiftId): Taste => {
  const t = rules.family.tastes[id];
  return t.love === gift ? 'love' : t.like.includes(gift) ? 'like' : 'plain';
};

function pay<S extends GameState>(s: S, cost: Amounts): S | Refusal {
  const economy = trySpend(s.economy, cost);
  return economy ? { ...s, economy } : { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
}
const refused = (x: GameState | Refusal): x is Refusal => 'ok' in x;
/** Raises the bond, and trust with it. */
function closer<S extends GameState>(rules: GameRules, s: S, id: ConsortId, bond: number, trust: number, change: Partial<Bond> = {}): S {
  const b = s.consorts[id];
  return { ...s, consorts: { ...s.consorts, [id]: { ...b, bond: b.bond + bond, trust: Math.min(rules.consorts.maxTrust, b.trust + trust), ...change } } };
}
export interface Closer { readonly bond: number; readonly level: number; readonly levelUp: boolean }
const change = (rules: GameRules, a: GameState, b: GameState, id: ConsortId): Closer => {
  const level = bondLevel(rules, b.consorts[id].bond);
  return { bond: b.consorts[id].bond - a.consorts[id].bond, level, levelUp: level > bondLevel(rules, a.consorts[id].bond) };
};

/** One evening out, with the answer the king gave her. */
export function goOut<S extends GameState>(rules: GameRules, s: S, id: ConsortId, place: DateId, answer: number, now: number): Outcome<S, Closer & { liked: 0 | 1 | 2 }> {
  const f = rules.family;
  if (!Object.hasOwn(rules.consorts.people, id) || !Object.hasOwn(f.dates, place) || !datesOpen(rules, s, id) || bondLevel(rules, s.consorts[id].bond) < f.dates[place].level) return LOCKED;
  const liked = f.answers[id][place][eveningOf(rules, s, id, place)]?.[answer];
  if (liked === undefined) return LOCKED;
  if (dateIn(rules, s, id, now) > 0) return NOT_NOW;
  const paid = pay(s, f.dates[place].cost);
  if (refused(paid)) return paid;
  const state = closer(rules, paid, id, f.points.date[liked], f.trust.date, { dates: s.consorts[id].dates + 1, lastDateUtcMs: now });
  return { ok: true, state, liked, ...change(rules, s, state, id) };
}

export function offerGift<S extends GameState>(rules: GameRules, s: S, id: ConsortId, gift: GiftId, now: number): Outcome<S, Closer & { taste: Taste }> {
  const f = rules.family;
  if (!Object.hasOwn(rules.consorts.people, id) || !Object.hasOwn(f.gifts, gift) || !arrived(rules, s, id)) return LOCKED;
  if (giftIn(rules, s, id, now) > 0) return NOT_NOW;
  const paid = pay(s, f.gifts[gift]);
  if (refused(paid)) return paid;
  const taste = tasteOf(rules, id, gift);
  const known = s.consorts[id].gifts;
  const state = closer(rules, countGift(rules, paid), id, f.points.gift[taste], f.trust.gift, { lastGiftUtcMs: now, gifts: known.includes(gift) ? known : [...known, gift] });
  return { ok: true, state, taste, ...change(rules, s, state, id) };
}

/** The next thing she would tell only him, or null when none is left. */
export const nextTalk = (rules: GameRules, s: GameState, id: ConsortId): { readonly index: number; readonly level: number; readonly open: boolean } | null => {
  const index = s.consorts[id].talks;
  const level = rules.family.talksAt[index];
  return level === undefined ? null : { index, level, open: arrived(rules, s, id) && bondLevel(rules, s.consorts[id].bond) >= level };
};
export function hearTalk<S extends GameState>(rules: GameRules, s: S, id: ConsortId): Outcome<S, { gained: Amounts }> {
  if (!Object.hasOwn(rules.consorts.people, id) || !nextTalk(rules, s, id)?.open) return LOCKED;
  const { economy, credited } = earn(rules, s.economy, rules.family.talkGain);
  return { ok: true, state: closer(rules, { ...s, economy }, id, 0, 0, { talks: s.consorts[id].talks + 1 }), gained: credited };
}

export const canDress = (rules: GameRules, s: GameState, id: ConsortId): boolean => arrived(rules, s, id) && bondLevel(rules, s.consorts[id].bond) >= rules.family.festivalDressLevel;
/** Her everyday clothes or her festival clothes. Only a look. */
export function wear<S extends GameState>(rules: GameRules, s: S, id: ConsortId, festival: boolean): Outcome<S> {
  if (!Object.hasOwn(rules.consorts.people, id) || (festival && !canDress(rules, s, id))) return LOCKED;
  return { ok: true, state: closer(rules, s, id, 0, 0, { festival }) };
}

const consortsOf = (s: GameState): ConsortId[] => (Object.keys(s.consorts) as ConsortId[]).filter((id) => s.consorts[id].status === 'consort');
export interface MomentNow { readonly moment: Moment; readonly her: ConsortId; readonly other: ConsortId | null; readonly heir: number | null; readonly waitMs: number }
/** The next small thing that happens at home, and to whom. Null while the king has no consort. */
export function momentNow(rules: GameRules, s: GameState, now: number): MomentNow | null {
  const here = consortsOf(s);
  const heirs = s.heirs.flatMap((h, i) => (h.name === null ? [] : [i]));
  const can = rules.family.moments.filter((m) => here.length >= m.needs.consorts && (!m.needs.heir || heirs.length > 0));
  const n = s.family.moments;
  const moment = can[n % (can.length || 1)];
  const her = here[n % (here.length || 1)];
  if (!moment || !her) return null;
  return {
    moment, her, other: moment.needs.consorts === 2 ? here[(n + 1) % here.length] ?? null : null,
    heir: moment.needs.heir ? heirs[n % heirs.length] ?? null : null, waitMs: wait(s.family.lastUtcMs, rules.family.momentEveryMs, now),
  };
}
export function shareMoment<S extends GameState>(rules: GameRules, s: S, id: string, option: number, now: number): Outcome<S, Closer & { gained: Amounts }> {
  const m = momentNow(rules, s, now);
  const o = m?.moment.id === id ? m.moment.options[option] : undefined;
  if (!m || !o) return LOCKED;
  if (m.waitMs > 0) return NOT_NOW;
  const paid = pay(s, o.cost ?? {});
  if (refused(paid)) return paid;
  const { economy, credited } = earn(rules, paid.economy, o.gain ?? {});
  const heirs = o.aptitude === undefined || m.heir === null ? s.heirs
    : s.heirs.map((h, i) => (i === m.heir ? { ...h, born: { ...h.born, [o.aptitude!]: Math.min(100, h.born[o.aptitude!] + 1) } } : h));
  let state: S = closer(rules, { ...paid, economy, heirs, family: { moments: s.family.moments + 1, lastUtcMs: now } }, m.her, o.bond, 0);
  if (m.other) state = closer(rules, state, m.other, o.bond, 0);
  return { ok: true, state, gained: credited, ...change(rules, s, state, m.her) };
}
