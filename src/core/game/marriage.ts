import type { ProductionBonuses } from '../../content/economy/bonuses';
import type { Aptitude } from '../../content/court/heirs';
import type { ResourceId } from '../../content/economy/types';
import type { GameRules } from '../../content/game/types';
import { heirStage } from './heirs';
import { earn, type GameState, type Outcome, type Spouse } from './state';

/** What other players may know of an heir. The server reads it from the kingdom, so both games see the same. */
export interface HeirCard {
  readonly key: number; readonly heir: number; readonly name: string; readonly renown: number; readonly title: number;
  readonly aptitudes: Readonly<Record<Aptitude, number>>; readonly best: Aptitude;
  /** What this heir is weakest in, and admires in others. */
  readonly seeks: Aptitude;
}
/** Whether the first would say yes to the second. */
export const likes = (rules: GameRules, a: HeirCard, b: HeirCard): boolean => b.aptitudes[a.seeks] >= rules.marriage.admires;

export const isSpouse = (rules: GameRules, x: unknown): x is Spouse => {
  const p = x as Partial<Spouse> | null;
  return typeof p === 'object' && p !== null && rules.heirs.names.includes(p.name as string) && Number.isInteger(p.heir) && p.heir! >= 0 && p.heir! < rules.heirs.birthKL.length &&
    typeof p.best === 'string' && Object.hasOwn(rules.marriage.bonus, p.best) && Number.isSafeInteger(p.atUtcMs) && p.atUtcMs! >= 0;
};
/** Writes down a marriage that the server has confirmed. `key` is when the heir was born. */
export function wed<S extends GameState>(rules: GameRules, s: S, key: number, spouse: Spouse, now: number): Outcome<S, { heir: number; gained: Partial<Readonly<Record<ResourceId, number>>> }> {
  const heir = s.heirs.findIndex((h) => h.bornUtcMs === key && h.name !== null && !h.spouse && heirStage(rules, h, now) === 'adult');
  if (heir < 0 || !isSpouse(rules, spouse)) return { ok: false, code: 'NO_HEIR' };
  const { economy, credited } = earn(rules, s.economy, rules.marriage.gift);
  const { name, best, atUtcMs } = spouse;
  return { ok: true, state: { ...s, economy, heirs: s.heirs.map((h, i) => (i === heir ? { ...h, spouse: { name, heir: spouse.heir, best, atUtcMs } } : h)) }, heir, gained: credited };
}
/** What every marriage adds to one kind of production. */
export const marriageBonus = (rules: GameRules, s: GameState, k: keyof ProductionBonuses): number =>
  s.heirs.reduce((n, h) => n + (h.spouse ? rules.marriage.bonus[h.spouse.best][k] ?? 0 : 0), 0);
