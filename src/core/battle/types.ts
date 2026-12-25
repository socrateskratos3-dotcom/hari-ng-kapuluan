import type { Attributes, FormationId, TroopCounts, TroopType } from '../../content/battle/types';
import type { ActiveSkillId, CommandSkillId, PassiveSkillId, StrikeKind } from '../../content/battle/types';

export type Side = 'player' | 'enemy';

export interface SkillSetup { readonly level: number; readonly rarityScale: number }
export interface ActiveSetup extends SkillSetup { readonly id: ActiveSkillId }
export interface CommandSetup extends SkillSetup { readonly id: CommandSkillId }
export interface PassiveSetup extends SkillSetup { readonly id: PassiveSkillId; readonly holder: 'commander' | 'lieutenant' }
/** A hero in front of one kind of troops: helps only them. */
export interface SquadSetup { readonly attributes: Attributes; readonly strike?: SkillSetup & { readonly kind: StrikeKind }; readonly passive?: SkillSetup & { readonly id: PassiveSkillId } }

export interface SideSetup {
  readonly troops: TroopCounts;
  readonly commander: Attributes;
  /** Heroes who help the whole army at half strength. Only armies stored in the Arena before save version 29 have them. */
  readonly lieutenants: readonly Attributes[];
  readonly squads?: Readonly<Partial<Record<TroopType, SquadSetup>>>;
  readonly formation: FormationId;
  /** Enemy stage strength S(s) multiplying troop ATK/DEF/HP (SYS §18). 1 for the player. */
  readonly strength: number;
  readonly starving: boolean;
  /** Extra army ATK as a fraction, from a marshal (SYS §23). */
  readonly attackBonus?: number;
  /** Extra HP of every troop as a fraction (boss stages, SYS §18). Enemy only. */
  readonly hpBonus?: number;
  /** ATK, DEF and HP of each troop type as a multiple of rank 1 (SYS §14). Player only. */
  readonly quality?: TroopCounts;
  readonly active?: ActiveSetup;
  readonly command?: CommandSetup;
  readonly passives: readonly PassiveSetup[];
}
export const BATTLE_SCHEMA_VERSION = 1 as const;

/**
 * Public input (Decision 23.1). The enemy is built from the stage table by `simulate`.
 * `player.troops` is the army deployed at the start of the battle (Decision 23.4): previously wounded troops are not part of it.
 * ResolverInput's `stage` is only echoed into BattleResult.stage.
 */
export interface BattleInput { readonly stage: number; readonly player: SideSetup }
/** Internal generic resolver input: two independently configured sides (no stage/enemy consistency check). */
export interface ResolverInput { readonly stage: number; readonly player: SideSetup; readonly enemy: SideSetup }

export type BattleEvent =
  | { readonly type: 'battle_start'; readonly player: SideSnapshot; readonly enemy: SideSnapshot }
  /** playerRoll/enemyRoll: PROVISIONAL — NOT CANON (PRNG algorithm and draw/roll order, 18C placeholder #2). */
  | { readonly type: 'round_start'; readonly round: number; readonly playerRoll: number; readonly enemyRoll: number }
  | { readonly type: 'skill'; readonly round: number; readonly side: Side; readonly skill: ActiveSkillId; readonly effect: number }
  | { readonly type: 'strike'; readonly round: number; readonly side: Side; readonly troop: TroopType; readonly kind: StrikeKind; readonly effect: number }
  | {
      readonly type: 'attack';
      readonly round: number;
      readonly side: Side; // the attacker
      readonly damage: number;
      readonly losses: TroopCounts; // suffered by the other side
      readonly targetRemaining: TroopCounts;
      readonly targetHpPct: number;
    }
  /** Fog hides the enemy: the visitors hit with this share of their strength in this round. */
  | { readonly type: 'fog'; readonly round: number; readonly hit: number }
  /** Burning stones from the mountain fall on both armies. */
  | { readonly type: 'fire'; readonly round: number; readonly losses: Readonly<Record<Side, TroopCounts>>; readonly player: SideSnapshot; readonly enemy: SideSnapshot }
  | { readonly type: 'round_end'; readonly round: number; readonly player: SideSnapshot; readonly enemy: SideSnapshot }
  | { readonly type: 'battle_end'; readonly winner: Side; readonly reason: EndReason; readonly rounds: number; readonly stars: 0 | 1 | 2 | 3 };

export interface SideSnapshot { readonly troops: TroopCounts; readonly hpPct: number }
export type EndReason = 'elimination' | 'round_limit';

export interface SideResult {
  readonly startTroops: TroopCounts;
  readonly remainingTroops: TroopCounts;
  readonly lost: TroopCounts;
  /** wounded/dead: Decision 23.3 (total-based largest-remainder allocation). For the enemy, reporting only — PROVISIONAL — NOT CANON. */
  readonly wounded: TroopCounts;
  readonly dead: TroopCounts;
  readonly hpPct: number;
}
/**
 * Public result contract, schemaVersion 1.
 * PROVISIONAL — NOT CANON fields/rules inside this contract:
 *  - events[].round_start.playerRoll/enemyRoll (PRNG algorithm and draw/roll behavior);
 *  - enemy.wounded and .dead (reporting only; the enemy has no wounded system);
 *
 * Decision 23 (approved, not provisional): tie/mutual-elimination resolution and the total-based wounded allocation.
 * Provisional casualty behavior left: none beyond what Decision 23 does not cover (enemy wounded/dead reporting).
 */
export interface BattleResult {
  readonly schemaVersion: typeof BATTLE_SCHEMA_VERSION;
  readonly stage: number;
  readonly winner: Side;
  readonly reason: EndReason;
  readonly rounds: number;
  readonly stars: 0 | 1 | 2 | 3;
  readonly player: SideResult;
  readonly enemy: SideResult;
  readonly events: readonly BattleEvent[];
}
export type { TroopType };
