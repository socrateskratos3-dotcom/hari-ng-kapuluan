import type { HeroId, HeroRarity } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import { createPrng } from '../battle/prng';
import { countMission } from './missions';
import { heroJoined } from './posts';
import { addRulerXp } from './ruler';
import type { GameState, Outcome } from './state';

export interface SummonState {
  /** Heroes who joined by summoning, in order. */
  readonly called: readonly HeroId[];
  /** Summons since the last Dakila or better, and since the last Alamat. */
  readonly sinceDakila: number;
  readonly sinceAlamat: number;
  readonly total: number;
  /** The one free choice after enough summons has been made. */
  readonly choiceUsed: boolean;
  readonly fragments: number;
  readonly seed: number;
}
/** Summons have their own seed, so battles never change what is called next. */
export const newSummon = (battleSeed: number): SummonState =>
  ({ called: [], sinceDakila: 0, sinceAlamat: 0, total: 0, choiceUsed: false, fragments: 0, seed: (battleSeed ^ 0x5bd1e995) >>> 0 });

const ORDER: readonly HeroRarity[] = ['karaniwan', 'bihira', 'dakila', 'alamat'];
/** Heroes who come by summoning, or as guests of an ally. PROVISIONAL - NOT CANON: story heroes are left out, because they join for free. */
export const summonPool = (rules: GameRules, rarity: HeroRarity): readonly HeroId[] =>
  (Object.keys(rules.heroes.roster) as HeroId[]).filter((id) => rules.heroes.roster[id].joinsAfterStage === null && rules.heroes.roster[id].rarity === rarity);

export interface Called { readonly id: HeroId; readonly isNew: boolean; readonly fragments: number }

function one(rules: GameRules, s: SummonState, guests: readonly (HeroId | null)[]): { state: SummonState; called: Called } {
  const r = rules.summon;
  const prng = createPrng(s.seed);
  let roll = prng.next();
  let rarity: HeroRarity = 'alamat';
  for (const x of ORDER) { if (roll < r.rates[x]) { rarity = x; break; } roll -= r.rates[x]; }
  if (s.sinceAlamat + 1 >= r.alamatPity) rarity = 'alamat';
  else if (s.sinceDakila + 1 >= r.dakilaPity && ORDER.indexOf(rarity) < ORDER.indexOf('dakila')) rarity = 'dakila';
  const pool = summonPool(rules, rarity);
  const id = pool[Math.floor(prng.next() * pool.length)]!;
  const isNew = !s.called.includes(id) && !guests.includes(id);
  const fragments = isNew ? 0 : r.duplicateFragments;
  return {
    called: { id, isNew, fragments },
    state: {
      ...s, called: isNew ? [...s.called, id] : s.called, fragments: s.fragments + fragments, total: s.total + 1,
      sinceDakila: ORDER.indexOf(rarity) >= ORDER.indexOf('dakila') ? 0 : s.sinceDakila + 1,
      sinceAlamat: rarity === 'alamat' ? 0 : s.sinceAlamat + 1, seed: (s.seed + 0x9e3779b9) >>> 0,
    },
  };
}

/** SYS §8: one Panawagan Token calls one hero. */
export function summonHeroes<S extends GameState>(rules: GameRules, s: S, count: number): Outcome<S, { readonly called: readonly Called[] }> {
  if (!Number.isInteger(count) || count < 1 || count > rules.summon.maxAtOnce) return { ok: false, code: 'INVALID_AMOUNT' };
  if (s.inventory.panawagan < count) return { ok: false, code: 'NOT_ENOUGH_TOKENS' };
  let summon = s.summon;
  const called: Called[] = [];
  for (let i = 0; i < count; i++) { const r = one(rules, summon, Object.values(s.ties).map((t) => t.guest)); summon = r.state; called.push(r.called); }
  return { ok: true, state: { ...addRulerXp(countMission(rules, s, 'summon', count), count * rules.ruler.xp.summon), summon, inventory: { ...s.inventory, panawagan: s.inventory.panawagan - count } }, called };
}

/** SYS §8: after 120 summons, once, any hero the player does not have. */
export function chooseHero<S extends GameState>(rules: GameRules, s: S, id: HeroId): Outcome<S> {
  if (s.summon.choiceUsed || s.summon.total < rules.summon.choiceAfter) return { ok: false, code: 'CHOICE_LOCKED' };
  if (!Object.hasOwn(rules.heroes.roster, id) || rules.heroes.roster[id].joinsAfterStage !== null || heroJoined(rules.heroes, s, id)) return { ok: false, code: 'HERO_ABSENT' };
  return { ok: true, state: { ...s, summon: { ...s.summon, choiceUsed: true, called: [...s.summon.called, id] } } };
}
