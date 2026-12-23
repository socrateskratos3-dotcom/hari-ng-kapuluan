import type { ConsortId } from '../../content/court/consorts';
import type { Aptitude, HeirRole, HeirStage } from '../../content/court/heirs';
import type { HeroId } from '../../content/heroes/roster';
import type { GameRules } from '../../content/game/types';
import { createPrng } from '../battle/prng';
import { isAway, heroJoined, postOf, tutorOf } from './posts';
import { kingdomLevel, type GameState, type Heir, type Outcome, type Refusal } from './state';

export const APTITUDES: readonly Aptitude[] = ['pamamahala', 'digma', 'kalakalan'];
const STAGES: readonly HeirStage[] = ['adult', 'youth', 'child', 'infant'];

export const heirStage = (rules: GameRules, h: Heir, now: number): HeirStage =>
  STAGES.find((x) => now - h.bornUtcMs >= rules.heirs.stageAtMs[x]) ?? 'infant';
export const tutorSubject = (rules: GameRules, id: HeroId): Aptitude | null => rules.heirs.tutors[rules.heroes.roster[id].heroClass] ?? null;

function lessonTime(rules: GameRules, h: Heir, a: Aptitude, now: number): number {
  const running = h.tutor && tutorSubject(rules, h.tutor.hero) === a ? Math.max(0, now - h.tutor.sinceUtcMs) : 0;
  return Math.min(rules.heirs.maxTaught * rules.heirs.lessonMs, h.taughtMs[a] + running);
}
/** Birth value plus one point for each full day of lessons, up to +20 (SYS §23). */
export const aptitude = (rules: GameRules, h: Heir, a: Aptitude, now: number): number =>
  Math.min(100, h.born[a] + Math.floor(lessonTime(rules, h, a, now) / rules.heirs.lessonMs));

/** Brings every heir the Kingdom Level allows. Without a consort the ruler takes in a child of the court. */
export function welcomeHeirs<S extends GameState>(rules: GameRules, s: S, now: number): S {
  const r = rules.heirs;
  const due = r.birthKL.filter((kl) => kingdomLevel(s) >= kl).length;
  if (s.heirs.length >= due) return s;
  const consorts = (Object.keys(s.consorts) as ConsortId[]).filter((id) => s.consorts[id].status === 'consort');
  const heirs = [...s.heirs];
  while (heirs.length < due) {
    // With several consorts, the one with the fewest children so far. PROVISIONAL - NOT CANON.
    const children = (id: ConsortId): number => heirs.filter((h) => h.parent === id).length;
    const parent = consorts.reduce<ConsortId | null>((a, id) => (a === null || children(id) < children(a) ? id : a), null);
    const prng = createPrng((s.battleSeed ^ Math.imul(heirs.length + 1, 0x9e3779b1)) >>> 0);
    const born = Object.fromEntries(APTITUDES.map((a) => {
      const other = parent ? r.consortAptitude[parent][a] : r.noConsortAptitude;
      return [a, Math.round((r.rulerAptitude + other) / 2) + Math.floor(prng.next() * (2 * r.spread + 1)) - r.spread];
    })) as Record<Aptitude, number>;
    heirs.push({ name: null, parent, bornUtcMs: now, born, taughtMs: { pamamahala: 0, digma: 0, kalakalan: 0 }, tutor: null, role: null, renown: 0, journeys: 0, journey: null, lastBattleUtcMs: null });
  }
  return { ...s, heirs };
}

const NO_HEIR: Refusal = { ok: false, code: 'NO_HEIR' };
const change = <S extends GameState>(s: S, i: number, c: Partial<Heir>): { ok: true; state: S } =>
  ({ ok: true, state: { ...s, heirs: s.heirs.map((h, j) => (j === i ? { ...h, ...c } : h)) } });

export function nameHeir<S extends GameState>(rules: GameRules, s: S, i: number, name: string): Outcome<S> {
  if (!s.heirs[i] || s.heirs[i].name !== null || !rules.heirs.names.includes(name) || s.heirs.some((h) => h.name === name)) return NO_HEIR;
  return change(s, i, { name });
}

/** Gives an heir a tutor, or ends the lessons with null. Lessons already taken are kept. */
export function setTutor<S extends GameState>(rules: GameRules, s: S, i: number, hero: HeroId | null, now: number): Outcome<S> {
  const h = s.heirs[i];
  if (!h) return NO_HEIR;
  if (hero !== null) {
    if (!Object.hasOwn(rules.heroes.roster, hero) || !heroJoined(rules.heroes, s, hero) || !tutorSubject(rules, hero)) return { ok: false, code: 'HERO_ABSENT' };
    if (heirStage(rules, h, now) === 'infant') return { ok: false, code: 'TOO_YOUNG' };
    if (h.journey) return { ok: false, code: 'HEIR_AWAY' };
    if (postOf(s, hero) || tutorOf(s, hero) !== null || isAway(s, hero)) return { ok: false, code: 'HERO_BUSY' };
  }
  const taughtMs = Object.fromEntries(APTITUDES.map((a) => [a, lessonTime(rules, h, a, now)])) as Record<Aptitude, number>;
  return change(s, i, { taughtMs, tutor: hero === null ? null : { hero, sinceUtcMs: now } });
}

/** One heir per role; an adult may change roles freely. PROVISIONAL - NOT CANON. */
export function setRole<S extends GameState>(rules: GameRules, s: S, i: number, role: HeirRole | null, now: number): Outcome<S> {
  const h = s.heirs[i];
  if (!h || (role !== null && !Object.hasOwn(rules.heirs.roles, role))) return NO_HEIR;
  if (heirStage(rules, h, now) !== 'adult') return { ok: false, code: 'TOO_YOUNG' };
  if (role !== null && s.heirs.some((o, j) => j !== i && o.role === role)) return { ok: false, code: 'ROLE_TAKEN' };
  return change(s, i, { role });
}

/** +0.1% for each point above 50, up to +5%; never a penalty. */
export const roleWorth = (rules: GameRules, h: Heir, role: HeirRole, now: number): number => {
  const r = rules.heirs;
  return Math.min(r.roleMax, Math.max(0, r.rolePerPoint * (aptitude(rules, h, r.roles[role], now) - r.roleBase)));
};
export const roleBonus = (rules: GameRules, s: GameState, role: HeirRole, now: number): number =>
  s.heirs.reduce((sum, h) => (h.role === role ? sum + roleWorth(rules, h, role, now) : sum), 0);
