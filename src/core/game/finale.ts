import type { FactionId } from '../../content/game/diplomacy';
import type { EndingId } from '../../content/game/finale';
import type { GameRules } from '../../content/game/types';
import { factionIds, isAllied } from './diplomacy';
import type { GameState, Outcome } from './state';

/** The ending reached and the peoples who were allied that day. */
export interface Ending { readonly id: EndingId; readonly allies: readonly FactionId[] }

export const alliesOf = (rules: GameRules, s: GameState): readonly FactionId[] => factionIds(rules).filter((f) => isAllied(rules, s, f));
export const endingFor = (rules: GameRules, allies: number): EndingId =>
  allies >= rules.finale.allies.consensus ? 'consensus' : allies >= rules.finale.allies.arms ? 'arms' : 'council';
export const councilOpen = (rules: GameRules, s: GameState): boolean => (s.stageStars[rules.finale.afterStage - 1] ?? 0) > 0;

/** PROVISIONAL - NOT CANON: the player calls the Council when ready after the last stage, once, so there is time to win allies. */
export function holdCouncil<S extends GameState>(rules: GameRules, s: S): Outcome<S, { readonly ending: Ending }> {
  if (!councilOpen(rules, s) || s.ending) return { ok: false, code: 'CHOICE_LOCKED' };
  const allies = alliesOf(rules, s);
  const ending = { id: endingFor(rules, allies.length), allies };
  return { ok: true, state: { ...s, ending }, ending };
}
