import type { GameRules } from '../../content/game/types';
import type { WarOutcome } from '../../content/game/war';
import type { BattleResult } from '../battle';
import type { GameState, Outcome } from './state';
import { grant, type Granted } from './reward';

/** One to three stars for a won attack, by the strength the attacker has left; none for a lost one. */
export function warStars(rules: GameRules, r: BattleResult): number {
  return r.winner !== 'player' ? 0 : 1 + rules.war.stars.filter((x) => r.player.hpPct >= x).length;
}
/** What a war gives a ruler who attacked at least once. */
export function warReward(rules: GameRules, outcome: WarOutcome, stars: number): GameRules['war']['rewards'][WarOutcome] {
  const { rewards, dangalPerStar, attacks } = rules.war;
  const r = rewards[outcome];
  const n = Math.min(attacks * 3, Math.max(0, Math.floor(stars)));
  return { ...r, resources: { ...r.resources, dangal: (r.resources.dangal ?? 0) + n * dangalPerStar } };
}
/** Takes the reward of one finished war. The numbers of wars grow, so an older one can never be taken again. */
export function takeWar<S extends GameState>(rules: GameRules, s: S, war: number, outcome: WarOutcome, stars: number): Outcome<S, { readonly granted: Granted }> {
  if (!Number.isSafeInteger(war) || war <= (s.lastWar ?? 0) || !(outcome in rules.war.rewards)) return { ok: false, code: 'NOT_READY' };
  const got = grant(rules, s, warReward(rules, outcome, stars));
  return { ok: true, state: { ...got.state, lastWar: war }, granted: got.granted };
}
