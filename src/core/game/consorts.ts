import type { ConsortId, Scene, TalkChoice } from '../../content/court/consorts';
import type { ProductionBonuses } from '../../content/economy/bonuses';
import type { GameRules } from '../../content/game/types';
import { trySpend } from '../economy/rates';
import { decreeOn } from './festival';
import { successorBonus } from './heir-title';
import { roleBonus } from './heirs';
import { marriageBonus } from './marriage';
import { postBonuses } from './posts';
import { rulerBonus } from './ruler';
import { shortfall, type Bond, type GameState, type Outcome, type Refusal } from './state';

/** The next part of her story, or null once it is told. */
export const nextScene = (rules: GameRules, s: GameState, id: ConsortId): Scene | null =>
  rules.consorts.people[id].scenes[s.consorts[id].scenes] ?? null;

/** What the king has still to do before the scene can begin. */
export function sceneNeeds(s: GameState, id: ConsortId, scene: Scene): Scene['needs'] | null {
  const { stage, judged, trust } = scene.needs ?? {};
  if (stage !== undefined && (s.stageStars[stage - 1] ?? 0) === 0) return { stage };
  if (judged !== undefined && s.court.judged < judged) return { judged };
  return trust !== undefined && s.consorts[id].trust < trust ? { trust } : null;
}
/** Milliseconds until she can be visited again; 0 = now. */
export const meetIn = (rules: GameRules, s: GameState, id: ConsortId, now: number): number => {
  const last = s.consorts[id].lastMetUtcMs;
  return last === null ? 0 : Math.max(0, last + rules.consorts.meetEveryMs - now);
};

export type Parting = 'talked' | 'consort' | 'friend' | 'leave' | 'notYet';
/** Whether she has come to court. */
export function arrived(rules: GameRules, s: GameState, id: ConsortId): boolean {
  const { arrivesAfterStage: after, town } = rules.consorts.people[id];
  if (town) return s.consorts[id].street >= town.talks.length;
  return after === 0 || (s.stageStars[after - 1] ?? 0) > 0;
}
const known = (rules: GameRules, s: GameState, id: ConsortId): boolean => Object.hasOwn(rules.consorts.people, id) && arrived(rules, s, id);
const NOT_NOW: Refusal = { ok: false, code: 'NOT_FREE_TO_MEET' };

function met<S extends GameState>(rules: GameRules, s: S, id: ConsortId, trust: number, now: number, change: Partial<Bond>): { state: S; trust: number } {
  const b = s.consorts[id];
  const total = Math.min(rules.consorts.maxTrust, Math.max(0, b.trust + trust));
  return { state: { ...s, consorts: { ...s.consorts, [id]: { ...b, trust: total, lastMetUtcMs: now, ...change } } }, trust: total - b.trust };
}

/** One whole meeting, given as the choices made in order. Nothing changes unless the conversation reached its end. */
export function meet<S extends GameState>(
  rules: GameRules, s: S, id: ConsortId, sceneId: string, path: readonly number[], now: number,
): Outcome<S, { trust: number; parting: Parting }> {
  const scene = known(rules, s, id) ? nextScene(rules, s, id) : null;
  if (!scene || scene.id !== sceneId || sceneNeeds(s, id, scene)) return { ok: false, code: 'STORY_LOCKED' };
  if (meetIn(rules, s, id, now) > 0) return NOT_NOW;
  let at: number | null = 0;
  let gained = 0;
  let last: TalkChoice | undefined;
  for (const i of path) {
    last = at === null ? undefined : scene.exchanges[at]?.[i];
    if (!last) return { ok: false, code: 'STORY_LOCKED' };
    gained += last.trust;
    at = last.next;
  }
  if (!last || at !== null) return { ok: false, code: 'STORY_LOCKED' };
  const b = s.consorts[id];
  let parting: Parting = last.ask ?? 'talked';
  if (parting === 'consort' && b.trust < rules.consorts.people[id].acceptsAt) parting = 'notYet';
  const change: Partial<Bond> = parting === 'talked' ? { scenes: b.scenes + 1, bond: b.bond + rules.family.points.scene }
    : parting === 'consort' ? { scenes: b.scenes + 1, bond: b.bond + rules.family.points.scene, status: 'consort' } : parting === 'friend' ? { status: 'friend' } : {};
  return { ok: true, ...met(rules, s, id, gained, now, change), parting };
}

/** A quiet evening: always possible between scenes, so trust can never get stuck. */
export function shareMeal<S extends GameState>(rules: GameRules, s: S, id: ConsortId, now: number): Outcome<S, { trust: number }> {
  if (!known(rules, s, id)) return { ok: false, code: 'STORY_LOCKED' };
  if (meetIn(rules, s, id, now) > 0) return NOT_NOW;
  const { palay, trust } = rules.consorts.meal;
  const economy = trySpend(s.economy, { palay });
  if (!economy) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, { palay }) ?? {} };
  return { ok: true, ...met(rules, { ...s, economy }, id, trust, now, { meals: s.consorts[id].meals + 1, bond: s.consorts[id].bond + rules.family.points.meal + (s.consorts[id].room ? rules.family.room.meal : 0) }) };
}

/** 1 for strangers, up to the number of levels. */
export const bondLevel = (rules: GameRules, bond: number): number => rules.family.levels.filter((n) => bond >= n).length;
/** What she adds to her specialty as consort. The base is SYS §23; the growth is PROVISIONAL - NOT CANON. */
export const consortBonus = (rules: GameRules, s: GameState, id: ConsortId, base: number): number =>
  base + (bondLevel(rules, s.consorts[id].bond) - 1) * rules.family.bonusPerLevel + (s.consorts[id].title ? rules.family.title.bonus : 0);

/** Everything that raises production: court posts (SYS §13), consorts and a regent (SYS §23). Additive (SYS §6). */
export function productionBonuses(rules: GameRules, s: GameState, now: number): ProductionBonuses {
  const all = { ...postBonuses(rules, s).production };
  for (const id of Object.keys(s.consorts) as ConsortId[]) {
    if (s.consorts[id].status !== 'consort') continue;
    for (const [k, v] of Object.entries(rules.consorts.people[id].bonus) as [keyof ProductionBonuses, number][]) all[k] += consortBonus(rules, s, id, v);
  }
  const everywhere = roleBonus(rules, s, 'regent', now) + successorBonus(rules, s) + rulerBonus(rules, s); // SYS §1: the ruler's own level
  for (const k of Object.keys(all) as (keyof ProductionBonuses)[]) all[k] += everywhere + marriageBonus(rules, s, k);
  if (s.tradition) all[rules.tradition.raises[s.tradition]] += rules.tradition.bonus; // SYS §3
  if (decreeOn(rules, s)) all.palay += rules.festival.decreeBonus; // SYS §25
  return all;
}
