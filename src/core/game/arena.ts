import type { FormationId, TroopCounts } from '../../content/battle/types';
import type { GameRules } from '../../content/game/types';
import type { HeroId } from '../../content/heroes/roster';
import { duel, type BattleResult, type SideSetup } from '../battle';
import { checkArmy, playerSide, type BattleReport } from './army';
import { squadsReady } from './leader';
import { NO_SQUADS, NO_TROOPS, addTroops, type GameState, type Refusal, type Squads } from './state';

export interface ArenaOrder { readonly troops: TroopCounts; readonly formation: FormationId }
/** What other players may know about an army. */
export interface ArenaArmy { readonly leader: HeroId; readonly troops: TroopCounts; readonly formation: FormationId; /** Missing in armies stored before save version 29. */ readonly squads?: Squads }

/** An army for the Arena, by the same limits as in the campaign. No ally joins. */
export function arenaSide(rules: GameRules, s: GameState, o: ArenaOrder, nowUtcMs: number): Refusal | { readonly ok: true; readonly side: SideSetup; readonly army: ArenaArmy } {
  const { bantay, talim, mamamana, sagwan } = o.troops; // nothing else from a request may pass
  const order = { stage: 0, troops: { bantay, talim, mamamana, sagwan }, formation: o.formation };
  return checkArmy(rules, s, order) ?? { ok: true, side: playerSide(rules, s, order, nowUtcMs), army: { leader: s.leader, troops: order.troops, formation: o.formation, squads: squadsReady(s, order.troops) } };
}
/** `a` attacks and `b` defends. The defender wins a tie, as in the campaign (Decision 23). */
export const arenaBattle = (rules: GameRules, a: SideSetup, b: SideSetup, seed: number): BattleResult => duel(rules.battle, a, b, seed);

/** The same report as a campaign battle, so that the same screen can show it. Nobody dies in the Arena. */
export const arenaReport = (result: BattleResult, mine: ArenaArmy, rival: NonNullable<BattleReport['rival']>): BattleReport => ({
  result, own: { sent: mine.troops, standing: addTroops(mine.troops, result.player.lost, -1), wounded: NO_TROOPS, dead: NO_TROOPS },
  aid: null, leader: mine.leader, squads: mine.squads ?? NO_SQUADS, reward: null, found: null, repeat: false, party: [], rival,
});
