import type { GameRules } from '../../content/game/types';

/** Hard stages, the watchtower and the weekly rematches. */
export interface ChallengeState {
  /** Best stars of each campaign stage in hard mode. */
  readonly hard: readonly number[];
  /** The highest floor won, and the defeats still allowed today, shared with the rematches. */
  readonly floor: number;
  readonly tries: number;
  /** For each boss, in order: how often it has lost a rematch, and whether it has lost this week. */
  readonly power: readonly number[];
  readonly beaten: readonly boolean[];
}
export const bossStages = (rules: GameRules): number[] => rules.battle.stages.filter((d) => d.boss).map((d) => d.stage);
export const newChallenge = (rules: GameRules): ChallengeState => ({
  hard: rules.battle.stages.map(() => 0), floor: 0, tries: rules.challenges.tower.tries,
  power: bossStages(rules).map(() => 0), beaten: bossStages(rules).map(() => false),
});
export const refreshChallenge = (rules: GameRules, c: ChallengeState, newWeek: boolean): ChallengeState =>
  ({ ...c, tries: rules.challenges.tower.tries, beaten: newWeek ? c.beaten.map(() => false) : c.beaten });
