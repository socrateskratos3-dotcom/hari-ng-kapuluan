// Data definitions only (no logic). Values and sources are in ./rules.ts.
import type { FINALE } from './finale';
import type { ChallengeRules } from './challenges';
import type { FestivalRules } from './festival';
import type { GearRules } from './gear';
import type { MissionRules } from './missions';
import type { SeaRules } from './sea';
import type { ChoiceId, StoryChoice } from './story';
import type { DiplomacyRules, TradeRules } from './diplomacy';
import type { HeroRarity, HeroRules } from '../heroes/roster';
import type { ConsortRules } from '../court/consorts';
import type { FamilyRules } from '../court/family';
import type { MailRules } from '../court/mail';
import type { IsleRules } from './isles';
import type { CompanionRules } from './companions';
import type { OutfitRules } from '../heroes/outfits';
import type { WeaponRules } from '../heroes/weapons';
import type { VisitRules } from '../court/visits';
import type { HeirRules } from '../court/heirs';
import type { SamahanRules } from './samahan';
import type { FeatRules } from './feats';
import type { ShopRules } from './shop';
import type { StoreRules } from './store';
import type { RulerRules } from './ruler';
import type { WarRules } from './war';
import type { ContestRules } from './contest';
import type { TraditionRules } from './tradition';
import type { HabagatRules } from './habagat';
import type { MarriageRules } from '../court/marriage';
import type { HeirDeedRules } from '../court/heir-deeds';
import type { CourtRules } from '../court/types';
import type { BattleRules, FormationId, TroopType } from '../battle/types';
import type { BuildingId, EconomyRules, ResourceId } from '../economy/types';

/** The ten MVP buildings: the economy's eight plus the two that produce nothing per hour. */
export type GameBuildingId = BuildingId | 'sanayan' | 'pandayan';
export type Cost = Partial<Readonly<Record<ResourceId, number>>>;

export interface BuildingDef {
  readonly unlockKL: number;
  readonly baseCostL2: Cost;
  readonly costGrowth: number;
  readonly t0Minutes: number;
}
export interface TroopTrainingDef {
  readonly cost: Cost;
  readonly secondsPerUnit: number;
  readonly requires: { readonly building: GameBuildingId; readonly level: number };
}

export type TroopRank = 1 | 2 | 3;
export interface GameRules {
  readonly economy: EconomyRules;
  readonly battle: BattleRules;
  readonly court: CourtRules;
  readonly heroes: HeroRules;
  readonly consorts: ConsortRules;
  readonly family: FamilyRules;
  readonly visits: VisitRules;
  readonly mail: MailRules;
  readonly weapons: WeaponRules;
  readonly outfits: OutfitRules;
  readonly companions: CompanionRules;
  readonly isles: IsleRules;
  readonly heirs: HeirRules;
  readonly deeds: HeirDeedRules;
  readonly marriage: MarriageRules;
  readonly samahan: SamahanRules;
  readonly war: WarRules;
  readonly contest: ContestRules;
  readonly tradition: TraditionRules;
  readonly habagat: HabagatRules;
  readonly ruler: RulerRules;
  readonly feats: FeatRules;
  readonly shop: ShopRules;
  readonly store: StoreRules;
  readonly buildings: Readonly<Record<GameBuildingId, BuildingDef>>;
  readonly maxBuildingLevel: number;
  readonly buildCostFactorL1: number;
  readonly buildTimeFactorL1: number;
  readonly timeGrowth: number;
  readonly cancelRefund: number;
  readonly hariUpgradeOtherBuildings: number;
  readonly founderSalvageBakal: number;
  readonly firstMuster: Readonly<Partial<Record<TroopType, number>>>;
  readonly troops: Readonly<Record<TroopType, TroopTrainingDef>>;
  /** SYS §14 tiers: multiples of the rank 1 stats, cost and time, and the Sanayan level that opens each. */
  readonly ranks: Readonly<Record<TroopRank, { readonly stats: number; readonly cost: number; readonly time: number; readonly sanayan: number }>>;
  readonly trainingSpeedPerLevel: number;
  readonly armyCap: { readonly base: number; readonly perPamumuno: number; readonly perSanayanLevel: number };
  /** Kingdom Level that opens each place for a hero in front of troops. */
  readonly squadsKL: readonly number[];
  readonly formationUnlockKL: Readonly<Record<FormationId, number>>;
  readonly woundedRecoveryMs: number;
  readonly rewards: {
    readonly ginto: readonly [base: number, perStage: number];
    readonly palayKahoy: readonly [base: number, perStage: number];
    readonly aralBase: number;
    readonly aralStageDivisor: number;
    readonly panawagan: number;
    readonly bossPanawagan: number;
    readonly panawaganCap: number;
  };
  readonly heroXp: {
    /** XP to the next level = [factor, exponent]. */
    readonly curve: readonly [factor: number, exponent: number];
    readonly maxLevel: number;
    readonly levelsPerKL: number;
    /** XP from one Small Aral. */
    readonly aralSmall: number; readonly aralMedium: number; readonly aralLarge: number;
    readonly firstClear: readonly [base: number, perStage: number];
  };
  /** Daily Sweep Allowance; `resources` and `heroXp` are fractions of the first-win reward. */
  readonly repeat: {
    readonly perDay: number; readonly bankMax: number; readonly resetHour: number;
    readonly resources: number; readonly heroXp: number;
  };
  readonly startPanawagan: number;
  /** Fragments for stars 2 to 5, and what each star adds to every attribute. */
  readonly heroStars: { readonly cost: readonly number[]; readonly bonus: number };
  readonly missions: MissionRules;
  readonly challenges: ChallengeRules;
  readonly festival: FestivalRules;
  readonly gear: GearRules;
  readonly sea: SeaRules;
  readonly story: Readonly<Record<ChoiceId, StoryChoice>>;
  readonly finale: typeof FINALE;
  readonly diplomacy: DiplomacyRules;
  readonly trade: TradeRules;
  readonly summon: {
    readonly rates: Readonly<Record<HeroRarity, number>>;
    /** The latest summon that brings a Dakila or better, and an Alamat. */
    readonly dakilaPity: number; readonly alamatPity: number;
    readonly choiceAfter: number; readonly duplicateFragments: number; readonly maxAtOnce: number;
  };
}
