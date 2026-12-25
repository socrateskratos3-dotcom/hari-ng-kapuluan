// Data definitions only (no logic). Sources: SYSTEMS_SPECIFICATION §9, §11, §14, §15, §16, §18.
export type TroopType = 'bantay' | 'talim' | 'mamamana' | 'sagwan';
export type TroopCounts = Readonly<Record<TroopType, number>>;
export type FormationId = 'hanay' | 'pader' | 'sibat';

export interface Attributes {
  readonly lakas: number;
  readonly tatag: number;
  readonly liksi: number;
  readonly talino: number;
  readonly pamumuno: number;
}
export interface TroopStats { readonly atk: number; readonly def: number; readonly hp: number }
export interface FormationDef { readonly atk: number; readonly def: number } // fractional deltas

export type ActiveSkillId = 'sugod' | 'daluyong' | 'hasik' | 'tuso';
export type PassiveSkillId = 'tapang' | 'bihasa' | 'panalangin' | 'matibay' | 'mapanuri';

/** Pagpapala (Babaylan) is missing: no hero uses it yet. */
export type CommandSkillId = 'pangunguna' | 'hangin' | 'armas' | 'estratehiya';
export interface CommandSkillDef {
  /** Army ATK, all damage in the first round, the formation's bonuses (its penalties stay), or the attributes from equipment (applied before the battle). */
  readonly kind: 'atk' | 'firstRound' | 'formation' | 'gear';
  readonly base: number;
}

export interface ActiveSkillDef {
  readonly target: 'self' | 'enemy';
  readonly stat: 'atk' | 'def';
  /** Fractional magnitude at skill level 1 and rarity scale 1.00 (a debuff when target is enemy). */
  readonly base: number;
  /** Rounds the effect lasts, counting the trigger round (SYS §11 Hasik: r and r+1). */
  readonly durationRounds: number;
}
/** What the hero in front of one kind of troops does on their own turn: their troops hit harder, their troops lose fewer, the enemy's guard drops, or the enemy's blows weaken. */
export type StrikeKind = 'charge' | 'guard' | 'break' | 'daze';

export interface PassiveSkillDef {
  readonly troop: TroopType | 'all';
  readonly stat: 'atk' | 'def' | 'hp';
  readonly base: number;
}

export interface StageDef {
  readonly stage: number;
  readonly chapter: number;
  readonly kingdomLevel: number;
  readonly enemyTroops: number;
  readonly strength: number;
  /** Percent mix, sums to 100. */
  readonly mix: TroopCounts;
  /** A boss stage: the one Active skill its commander uses (SYS §18). */
  readonly boss?: { readonly skill: ActiveSkillId; readonly level: number; readonly rarityScale: number };
  /** The storm on this battlefield: how hard these troops hit, on both sides, as a multiple. */
  readonly weather?: Partial<TroopCounts>;
  /** Thick fog: in these rounds the visiting army hits with only this share of its strength. The people of the place see well enough. */
  readonly fog?: { readonly rounds: readonly number[]; readonly hit: number };
  /** A mountain of fire: at the end of these rounds, burning stones take this share of each army. */
  readonly fire?: { readonly rounds: readonly number[]; readonly loss: number };
}

/** PROVISIONAL — NOT CANON. Implementation assumptions where the specification is incomplete. */
export interface ProvisionalAssumptions {
  /** PROVISIONAL: PRNG algorithm. */
  readonly prng: 'mulberry32';
}

export interface BattleRules {
  /** SYS §15 / Decision 23.3: wounded share of total lost troops, percent. */
  readonly woundedSharePercent: number;
  /** SYS §11: skill levels 1–5. */
  readonly minSkillLevel: number;
  readonly maxSkillLevel: number;
  /** SYS §15/§296: commander + 2 lieutenants. */
  readonly maxLieutenants: number;
  readonly maxRounds: number;
  readonly damageRollMin: number;
  readonly damageRollMax: number;
  readonly counterAdvantage: number;
  readonly counterDisadvantage: number;
  /** counters[g] is the troop type that g beats (SYS §15). */
  readonly counters: Readonly<Record<TroopType, TroopType>>;
  readonly commanderCoefficient: number;
  readonly lieutenantWeight: number;
  readonly starvationMorale: number;
  readonly troopStats: Readonly<Record<TroopType, TroopStats>>;
  readonly formations: Readonly<Record<FormationId, FormationDef>>;
  /** The share of the fog that still blinds, by formation; 1 where nothing is given. */
  readonly fogSight: Partial<Record<FormationId, number>>;
  /** The share of burning stones that still gets through, by formation; 1 where nothing is given. */
  readonly fireShelter: Partial<Record<FormationId, number>>;
  readonly activeRounds: readonly number[];
  readonly skillLevelGrowth: number;
  readonly lieutenantPassiveWeight: number;
  /** Heroes in front of one kind of troops. */
  readonly squads: {
    /** How much of the hero's attributes their own troops get. */
    readonly weight: number;
    /** Share of the passive skill, and the share when it suits the troops they lead. */
    readonly passive: number;
    readonly passiveOwn: number;
    /** The first round of each kind's special skill, and the rounds until it comes again. */
    readonly rounds: Readonly<Record<TroopType, number>>;
    readonly every: number;
    /** Fraction at skill level 1 and rarity scale 1.00. */
    readonly strikes: Readonly<Record<StrikeKind, number>>;
    /** No strike goes above this. */
    readonly strikeMax: number;
  };
  readonly activeSkills: Readonly<Record<ActiveSkillId, ActiveSkillDef>>;
  readonly passiveSkills: Readonly<Record<PassiveSkillId, PassiveSkillDef>>;
  readonly commandSkills: Readonly<Record<CommandSkillId, CommandSkillDef>>;
  readonly stars: {
    readonly twoStarMinHp: number;
    readonly threeStarMinHp: number;
    readonly threeStarMaxRounds: number;
  };
  readonly enemy: {
    readonly baseTroops: number;
    readonly troopGrowth: number;
    readonly tutorialStage1Factor: number;
    readonly strengthStep: number;
    readonly attributeBase: number;
    readonly attributeStep: number;
    /** Boss stages: commander attributes multiplier and extra troop HP as a fraction. */
    readonly bossAttributes: number;
    readonly bossHpBonus: number;
  };
  /** Chapters 1 and 2, Stages 1–10. */
  readonly stages: readonly StageDef[];
  readonly provisional: ProvisionalAssumptions;
}
