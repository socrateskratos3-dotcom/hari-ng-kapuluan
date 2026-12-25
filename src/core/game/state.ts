import type { Ending } from './finale';
import type { TroopRank } from '../../content/game/types';
import { NO_RANKS, type Ranks } from './ranks';
import type { Choices } from './story';
import type { SweepState } from './sweep';
import { newGear, type GearState } from './gear';
import { newSea, type SeaState } from './sea';
import { newTies, newTrade, type Ties, type TradeState } from './diplomacy';
import { newMissions, type MissionsState } from './missions';
import { NEW_LOGIN, NEW_WEEK, type LoginState, type WeekState } from './week';
import type { ItemId } from '../../content/game/missions';
import { NEW_MAIL, type MailState } from './mail';
import type { LooksState } from './looks';
import type { StoreState } from './store';
import { NEW_FEATS, type FeatState } from './feat-state';
import { NEW_RULER, type RulerState } from './ruler';
import type { Outfits } from './outfit';
import type { IslesState } from './isles';
import type { Companions } from './companion';
import { noWeapons, type Weapons } from './weapon';
import { newVisits, type VisitState } from './visits';
import { FIRST_SKILLS } from './hero-skill';
import { newSummon, type SummonState } from './summon';
import type { TroopCounts, TroopType } from '../../content/battle/types';
import type { Cost, GameBuildingId, GameRules } from '../../content/game/types';
import { newChallenge, type ChallengeState } from './challenge-state';
import type { ContestState } from './contest';
import { NEW_FESTIVAL, NO_BANNER, type BannerState, type FestivalState } from './festival';
import type { ConsortId } from '../../content/court/consorts';
import type { GiftId } from '../../content/court/family';
import type { Aptitude, HeirRole } from '../../content/court/heirs';
import type { JourneyId } from '../../content/court/heir-deeds';
import type { HeroId, SkillSlot } from '../../content/heroes/roster';
import type { FactionId } from '../../content/game/diplomacy';
import type { HabagatState } from './habagat';
import type { ResourceId } from '../../content/economy/types';
import type { EconomyState } from '../economy/types';
import { dangalCap, storageCap } from '../economy/rates';

/** `week` is the server's number for it. */
export interface GiantClaim { readonly week: number; readonly tiers: number }
export interface BuildOrder {
  readonly building: GameBuildingId;
  readonly toLevel: number;
  readonly startUtcMs: number;
  readonly endUtcMs: number;
  readonly paid: Cost;
  /** Members of the samahan whose help is already counted in the end time. Missing until the first. */
  readonly helped?: number;
}
/** `from` is the rank that is trained again; 0 = new troops. */
export interface TrainingOrder { readonly troops: TroopCounts; readonly rank: TroopRank; readonly from: 0 | TroopRank; readonly startUtcMs: number; readonly endUtcMs: number }
export interface WoundedBatch { readonly troops: TroopCounts; readonly ranks: Ranks; readonly readyUtcMs: number }

/**
 * Release 1 game state. Invariant: `economy.troops` (food upkeep, wounded included) equals
 * sum(army.available) + sum(army.wounded). Troops still in training do not eat yet.
 */
export type Squads = Readonly<Record<TroopType, HeroId | null>>;
export const NO_SQUADS: Squads = { bantay: null, talim: null, mamamana: null, sagwan: null };
export interface GameState {
  readonly economy: EconomyState;
  readonly facilities: { readonly sanayan: number; readonly pandayan: number };
  readonly builder: BuildOrder | null;
  /** The second builder's work. When the first is done, this one takes that place, so it is only set beside `builder`. */
  readonly builder2: BuildOrder | null;
  readonly training: TrainingOrder | null;
  readonly army: { readonly available: TroopCounts; readonly ranks: Ranks; readonly wounded: readonly WoundedBatch[] };
  readonly inventory: Readonly<Record<ItemId, number>>;
  /** Best star rating per cleared stage; index 0 is Stage 1; 0 = not cleared. */
  readonly stageStars: readonly number[];
  readonly choices: Choices;
  /** How the story ended; null = not yet. */
  readonly ending: Ending | null;
  readonly flags: { readonly founderSalvageGranted: boolean; readonly firstMusterUsed: boolean };
  readonly battleSeed: number;
  /** Rewards taken for giants, the latest weeks only. Missing until the first. */
  readonly giants?: readonly GiantClaim[];
  /** The number of the last samahan war whose reward was taken. Missing until the first. */
  readonly lastWar?: number;
  /** The weekly contest. Missing until the first points. */
  readonly contest?: ContestState;
  readonly court: CourtState;
  readonly posts: PostsState;
  readonly consorts: Readonly<Record<ConsortId, Bond>>;
  readonly family: FamilyState;
  readonly visits: VisitState;
  readonly mail: MailState;
  readonly weapons: Weapons;
  readonly outfits: Outfits;
  /** Missing until the first animal comes. */
  readonly companions?: Companions;
  /** Missing until the first journey to an unknown island. */
  readonly isles?: IslesState;
  /** Missing until something is bought in the Perlas shop. */
  readonly looks?: LooksState;
  /** Real-money purchases and the spending limit. Missing until one of them is used. */
  readonly store?: StoreState;
  /** The founding tradition. Missing until it is chosen. */
  readonly tradition?: FactionId;
  /** The Habagat Voyage of this week. Missing until the first ship is home. */
  readonly habagat?: HabagatState;
  readonly challenge: ChallengeState;
  readonly festival: FestivalState;
  readonly banner: BannerState;
  readonly heirs: readonly Heir[];
  /** Index of the heir who is to follow the ruler. */
  readonly successor: number | null;
  /** Border battles won by the heirs. */
  readonly border: number;
  /** The hero who leads the army. */
  readonly leader: HeroId;
  /** The hero in front of each kind of troops. One with a court duty stays chosen but does not fight. */
  readonly squads: Squads;
  /** Total XP earned; the level follows from it. */
  readonly heroXp: Readonly<Record<HeroId, number>>;
  /** 1 to 5. */
  readonly heroStars: Readonly<Record<HeroId, number>>;
  readonly heroSkills: Readonly<Record<HeroId, Readonly<Record<SkillSlot, number>>>>;
  readonly gear: GearState;
  readonly sea: SeaState;
  readonly ties: Ties;
  readonly trade: TradeState;
  readonly summon: SummonState;
  readonly missions: MissionsState;
  readonly ruler: RulerState;
  readonly feats: FeatState;
  readonly week: WeekState;
  readonly login: LoginState;
  /** Daily Sweep Allowance, shared by Sweep and manual replays. */
  readonly sweep: SweepState;
}
export interface Heir {
  /** null until the player has chosen. */
  readonly name: string | null;
  /** The consort when the heir arrived, if any. */
  readonly parent: ConsortId | null;
  readonly bornUtcMs: number;
  readonly born: Readonly<Record<Aptitude, number>>;
  readonly taughtMs: Readonly<Record<Aptitude, number>>;
  readonly tutor: { readonly hero: HeroId; readonly sinceUtcMs: number } | null;
  readonly role: HeirRole | null;
  /** Respect earned on journeys and at the border; it brings titles. */
  readonly renown: number;
  readonly journeys: number;
  readonly journey: { readonly to: JourneyId; readonly startUtcMs: number; readonly endUtcMs: number } | null;
  readonly lastBattleUtcMs: number | null;
  /** Married to an heir of another player's kingdom. Missing while unmarried, as in every save from before marriages. */
  readonly spouse?: Spouse;
}
/** `heir` says which of that kingdom's heirs it is, and so how they look. */
export interface Spouse { readonly name: string; readonly heir: number; readonly best: Aptitude; readonly atUtcMs: number }
export interface Bond {
  readonly trust: number;
  /** Story scenes completed. */
  readonly scenes: number;
  readonly meals: number;
  readonly lastMetUtcMs: number | null;
  readonly status: 'guest' | 'friend' | 'consort';
  /** Closeness that keeps growing after her story is told. */
  readonly bond: number;
  readonly dates: number;
  readonly lastDateUtcMs: number | null;
  readonly lastGiftUtcMs: number | null;
  /** The gifts whose welcome the king has seen. */
  readonly gifts: readonly GiftId[];
  /** Private talks heard. */
  readonly talks: number;
  /** Wears her festival clothes. */
  readonly festival: boolean;
  /** Talks in the streets of the town, before she came to court. */
  readonly street: number;
  /** Has a room of her own, and a title at court. */
  readonly room: boolean;
  readonly title: boolean;
  /** The hero she stands behind. */
  readonly hero: HeroId | null;
}
/** What the family remembers: moments shared so far, and when the last one was. */
export interface FamilyState { readonly moments: number; readonly lastUtcMs: number | null }
export const NEW_FAMILY: FamilyState = { moments: 0, lastUtcMs: null };

export const STRANGER: Bond = { trust: 0, scenes: 0, meals: 0, lastMetUtcMs: null, status: 'guest', bond: 0, dates: 0, lastDateUtcMs: null, lastGiftUtcMs: null, gifts: [], talks: 0, festival: false, street: 0, room: false, title: false, hero: null };
export const NEW_CONSORTS: GameState['consorts'] = { hiyas: STRANGER, ligaya: STRANGER, mayumi: STRANGER, sinag: STRANGER, himig: STRANGER, sidlak: STRANGER, marilag: STRANGER, luningning: STRANGER };
export interface PostsState {
  readonly seats: Readonly<Partial<Record<GameBuildingId, HeroId>>>;
  /** When the last free appointment was used. */
  readonly lastFreeUtcMs: number | null;
}
export const NO_POSTS: PostsState = { seats: {}, lastFreeUtcMs: null };
export interface CourtState {
  /** Habag (+) / Higpit (-). Never changes stats (SYS §20). */
  readonly habag: number;
  readonly judged: number;
  readonly waiting: number;
  /** null before petitions unlock and while the hall is full. */
  readonly nextPetitionUtcMs: number | null;
}
export const NEW_COURT: CourtState = { habag: 0, judged: 0, waiting: 0, nextPetitionUtcMs: null };

export type RefusalCode =
  | 'NO_TRIES' | 'NO_WALKS' | 'NO_LETTER' | 'NOT_ENOUGH_METAL' | 'BEATEN_THIS_WEEK' | 'NO_ALLIES_HERE' | 'FESTIVAL_CLOSED' | 'SOLD_OUT' | 'NOT_ENOUGH_PERLAS' | 'OVER_LIMIT' | 'NOT_ENOUGH_MARKS'
  | 'BUILDER_BUSY' | 'NOTHING_TO_CANCEL' | 'MAX_LEVEL' | 'NEEDS_KINGDOM_LEVEL' | 'NEEDS_OTHER_BUILDINGS'
  | 'NOT_ENOUGH_RESOURCES' | 'TRAINING_BUSY' | 'NEEDS_BUILDING' | 'INVALID_AMOUNT' | 'ALREADY_USED'
  | 'STAGE_LOCKED' | 'FORMATION_LOCKED' | 'NOT_ENOUGH_TROOPS' | 'EMPTY_ARMY' | 'OVER_ARMY_CAP'
  | 'NO_PETITION' | 'NEEDS_REPUTATION' | 'HERO_ABSENT' | 'SEATS_FULL' | 'ALREADY_POSTED' | 'COMMANDER_AWAY'
  | 'NOT_FREE_TO_MEET' | 'STORY_LOCKED' | 'NO_HEIR' | 'TOO_YOUNG' | 'HERO_BUSY' | 'ROLE_TAKEN' | 'HEIR_AWAY' | 'HEIR_RESTS' | 'NEEDS_TITLE' | 'HERO_AT_CAP' | 'NOT_ENOUGH_ARAL' | 'SWEEP_LOCKED' | 'NO_ATTEMPTS' | 'NOT_ENOUGH_TOKENS' | 'CHOICE_LOCKED' | 'NOT_READY' | 'CARED_TODAY' | 'NO_BAON' | 'TOO_FAR' | 'GUIDE_CANNOT' | 'NO_ITEM' | 'NO_SHIP' | 'DAILY_LIMIT' | 'NO_REQUEST' | 'NEEDS_UGNAYAN' | 'TRIAL_NOT_MET' | 'NOT_ALLIED' | 'ENVOY_SENT' | 'FESTIVAL_SOON' | 'TRADE_CLOSED' | 'TRADE_LIMIT' | 'TRADERS_AWAY' | 'STORAGE_FULL' | 'SHIPYARD_BUSY' | 'HARBOR_FULL' | 'VOYAGES_FULL' | 'NEEDS_REPAIR' | 'GEAR_FULL' | 'MAX_STAR' | 'SKILL_LOCKED' | 'MAX_SKILL' | 'NOT_ENOUGH_HUSAY' | 'NOT_ENOUGH_FRAGMENTS' | 'SQUADS_FULL';
export interface Refusal {
  readonly ok: false;
  readonly code: RefusalCode;
  readonly building?: GameBuildingId;
  readonly amount?: number;
  readonly missing?: Cost;
}
export type Outcome<G, X = unknown> = Refusal | ({ readonly ok: true; readonly state: G } & X);

export const NO_TROOPS: TroopCounts = { bantay: 0, talim: 0, mamamana: 0, sagwan: 0 };
export const troopTotal = (c: TroopCounts): number => c.bantay + c.talim + c.mamamana + c.sagwan;
export const addTroops = (a: TroopCounts, b: TroopCounts, sign: 1 | -1 = 1): TroopCounts => ({
  bantay: a.bantay + sign * b.bantay, talim: a.talim + sign * b.talim,
  mamamana: a.mamamana + sign * b.mamamana, sagwan: a.sagwan + sign * b.sagwan,
});

export function buildingLevel(s: GameState, id: GameBuildingId): number {
  return id === 'sanayan' || id === 'pandayan' ? s.facilities[id] : s.economy.buildings[id];
}
export const kingdomLevel = (s: GameState): number => s.economy.buildings.bahayHari;

export function capOf(rules: GameRules, e: EconomyState, r: ResourceId): number {
  return r === 'dangal' ? dangalCap(rules.economy, e.buildings.bulwagan) : storageCap(rules.economy, e.buildings.kamalig);
}

/** Adds resources up to the storage cap; the overflow is lost (SYS §4) and stock already above the cap is kept. */
export function earn(rules: GameRules, e: EconomyState, gain: Cost): { economy: EconomyState; credited: Cost } {
  const resources: Record<ResourceId, number> = { ...e.resources };
  const credited: Partial<Record<ResourceId, number>> = {};
  for (const [k, v] of Object.entries(gain) as [ResourceId, number][]) {
    const before = resources[k];
    resources[k] = Math.max(before, Math.min(capOf(rules, e, k), before + v));
    credited[k] = resources[k] - before;
  }
  return { economy: { ...e, resources }, credited };
}

export function shortfall(e: EconomyState, cost: Cost): Cost | undefined {
  const missing: Partial<Record<ResourceId, number>> = {};
  for (const [k, v] of Object.entries(cost) as [ResourceId, number][]) {
    if (e.resources[k] < v) missing[k] = Math.ceil(v - e.resources[k]);
  }
  return Object.keys(missing).length > 0 ? missing : undefined;
}

export function createInitialGameState(rules: GameRules, economy: EconomyState, battleSeed: number): Omit<GameState, 'sweep'> {
  return {
    economy, facilities: { sanayan: 0, pandayan: 0 }, builder: null, builder2: null, ruler: NEW_RULER, feats: NEW_FEATS, training: null,
    army: { available: NO_TROOPS, ranks: NO_RANKS, wounded: [] },
    inventory: { panawagan: rules.startPanawagan, aralSmall: 0, aralMedium: 0, aralLarge: 0, husay: 0, perlas: 0, bituin: 0 },
    stageStars: rules.battle.stages.map(() => 0),
    choices: { rations: null, aid: null, rafts: null, shore: null, forge: null, gong: null, path: null, wood: null }, ending: null,
    flags: { founderSalvageGranted: false, firstMusterUsed: false },
    battleSeed: battleSeed >>> 0,
    court: NEW_COURT, posts: NO_POSTS, consorts: NEW_CONSORTS, family: NEW_FAMILY, visits: newVisits(rules), mail: NEW_MAIL, weapons: noWeapons(rules), outfits: {}, challenge: newChallenge(rules), festival: NEW_FESTIVAL, banner: NO_BANNER, heirs: [], successor: null, border: 0, leader: rules.heroes.firstLeader, squads: NO_SQUADS, summon: newSummon(battleSeed), missions: newMissions(battleSeed), week: NEW_WEEK, login: NEW_LOGIN, gear: newGear(battleSeed), sea: newSea(battleSeed), ties: newTies(rules), trade: newTrade(rules),
    heroSkills: Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, FIRST_SKILLS])) as GameState['heroSkills'],
    heroStars: Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, 1])) as Record<HeroId, number>,
    heroXp: Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, 0])) as Record<HeroId, number>,
  };
}
