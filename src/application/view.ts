import type { ProductionBonuses } from '../content/economy/bonuses';
import type { EndingId } from '../content/game/finale';
import type { TroopRank } from '../content/game/types';
import type { ActiveSkillId, CommandSkillId, PassiveSkillId, Attributes, FormationId, StrikeKind, TroopCounts, TroopType } from '../content/battle/types';
import type { ChoiceId, StoryOption } from '../content/game/story';
import type { PetitionId } from '../content/court/petitions';
import type { JudgmentOption } from '../content/court/types';
import type { ConsortId, Scene } from '../content/court/consorts';
import type { DateId, GiftId, MomentOption, Taste } from '../content/court/family';
import type { IsleId } from '../content/game/isles';
import type { WarRules } from '../content/game/war';
import type { CompanionId } from '../content/game/companions';
import type { OutfitNeed } from '../content/heroes/outfits';
import type { LetterId, Writer } from '../content/court/mail';
import type { TownId } from '../content/court/visits';
import type { Aptitude, HeirRole, HeirStage } from '../content/court/heirs';
import type { JourneyId, JourneyOption } from '../content/court/heir-deeds';
import type { BorderOrder } from '../core/index';
import type { HeroClass, SignatureKind, HeroId, HeroRarity, PostBonus, SkillSlot } from '../content/heroes/roster';
import type { ResourceId } from '../content/economy/types';
import type { FeatDef, FeatId } from '../content/game/feats';
import type { LookId, LookKind } from '../content/game/shop';
import type { PackId, PackRules } from '../content/game/store';
import type { ChestReward, MissionId, WeeklyId } from '../content/game/missions';
import type { FactionId, House, RequestDef, TradeGood, TrialId } from '../content/game/diplomacy';
import type { DestinationDef, DestinationId, Season, ShipKind } from '../content/game/sea';
import type { GearRarity, GearSlot } from '../content/game/gear';
import type { Cost, GameBuildingId, GameRules } from '../content/game/types';
import { ownTroops, squadPlaces, daysToNewWeek, loginReady, weeklyOpen, weeklyProgress,
  NO_TROOPS, TROOP_TYPES, addTroops, rankCount, advisorBonus, armyCap, buildStageEnemy, buildingLevel, cancelRefund, capOf, checkArmy, checkBattle,
  consumptionPerHour, currentPetition, checkSweep, nextResetUtcMs, nextReward, playerSide, freeMoveIn, heroJoined, kingdomLevel, offlineCapMs, optionRefusal, populationCap, postBonuses, postOf, productionPerHour, seatCount, shortfall,
  contestChestReady, contestIn, contestNow, contestOpen, kingdomPower, bestAptitude, borderCap, borderEnemy, borderPrize, borderSide, checkBorder, journeyStory, nameSuccessor, restIn, titleOf, voyageMs, bossStages, challengeCap, challengeEnemy, challengePrize, challengeSide, checkChallenge, conditionOf, floorBoss, hardOpen, towerOpen, skirmish, festivalNow, festivalOpen, grainMarks, weeksToFestival,
  lookIds, looksOf, packIds, packRefusal, storeOf, storeSpent, type Order, habagatNow, habagatWeek, habagatDays, habagatReady, weeksToHabagat, featIds, featProgress, featReady, rulerLevel, rulerXpAt, rulerXpToNext, rulerBonus, rulerGift, builderCount, buildersFree, buildOrders, APTITUDES, bondLevel, atCourt, supportOf, supporterOf, type Spouse, type GiantClaim, womanOut, baonLeft, nextBaonIn, isleIds, isleNow, isleOpen, isleWhole, isleGuide, placesOf, neighborsOf, canReach, taleAt, battleNumber, type Place, companionIds, companionLevel, companionOf, checkCare, growthAt, mealCost, canDress, consortBonus, dateIn, datesOpen, eveningOf, giftIn, isFriend, checkWeapon, outfitProgress, type OutfitProgress, weaponCost, weaponStrike, type WeaponCost, letters, noteRead, writerToday, nextWalkIn, outside, storyOf, townIds, visitOffers, walksLeft, type VisitOffer, momentNow, nextTalk, tasteOf, aptitude, aralFor, arrived, commanderFor, heroLevel, heroLevelCap, xpAt, xpToNext, skillEffect, heirStage, meetIn, nextScene, roleBonus, roleWorth, tutorOf, tutorSubject, productionBonuses, sceneNeeds, simulate, stageUnlocked, starCost, alliesOf, councilOpen, endingFor, type Ending, choiceOpen, answerRequest, guestOf, inviteGuest, isAllied, openRequest, passTrial, signPact, factionIds, giftGain, heirEnvoyWorth, holdFestival, maxGift, maxTrade, sendEnvoy, envoyWorth, tieRoom, tieStatus, trade, tradeRate, tradeReturn, tradeSlots, type TieStatus, buildShip, heroBusy, repairCost, repairShip, seasonAt, seasonEndsAt, setSail, voyageChance, voyageSlots, craftCost, craftGear, gearStats, improveCost, improveGear, type GearItem, skillCost, skillUnlockLevel, missionPoints, summonPool, trainingCost, trainingTimeMs, troopTotal, upgradeCost, upgradeRequirement, buildMs,
  woundedTotal, type BattleOrder, type Refusal, type StageReward,
} from '../core/index';
import type { ArenaOrder, BannerState, ChallengeOrder, Prize, SideSetup } from '../core/index';
import type { Condition } from '../content/game/challenges';
import type { AniGoodId } from '../content/game/festival';
import type { ContestId, ContestSource } from '../content/game/contest';
import type { SaveDocument } from './save-document';

// Read models for the UI. No rules live here: every value comes from core.
export const RESOURCE_IDS: readonly ResourceId[] = ['palay', 'kahoy', 'bakal', 'ginto', 'dangal'];
export { TROOP_TYPES, troopTotal };

/** A skill's level, its strength now and at the next level, and the Husay Tokens for that; null at the highest. */
export interface SkillView {
  readonly level: number; readonly effect: number; readonly next: number | null; readonly cost: number | null;
  readonly unlockLevel: number; readonly unlocked: boolean;
}
export interface ResourceView {
  readonly id: ResourceId; readonly amount: number; readonly cap: number;
  readonly perHour: number; readonly gainPerHour: number; readonly usePerHour: number;
}
export interface BuildingView {
  readonly id: GameBuildingId; readonly level: number;
  /** Seconds left when this building is in the builder queue. */
  readonly secondsLeft: number | null; readonly progress: number;
  readonly next: {
    readonly level: number; readonly cost: Cost; readonly timeMs: number; readonly instant: boolean;
    readonly refusal: Refusal | null; readonly effect: readonly [name: EffectName, from: number, to: number][];
  } | null;
}
export type EffectName = 'perHour' | 'housing' | 'storage' | 'offlineHours' | 'armyCap' | 'trainingSpeed' | 'dangalCap' | 'kingdomLevel';
/** A hero's own weapon. `strike` = what it adds to the special skill, as a share. */
export interface WeaponView {
  readonly level: number; readonly max: number; readonly attributes: readonly (keyof Attributes)[]; readonly bonus: number; readonly strike: number; readonly effect: number;
  readonly next: { readonly bonus: number; readonly effect: number; readonly cost: WeaponCost; readonly refusal: Refusal | null } | null;
}
/** Something she is given once at court. */
export interface AtCourt { readonly has: boolean; readonly level: number; readonly open: boolean; readonly cost: Partial<Readonly<Record<ResourceId, number>>>; readonly affordable: boolean }
export interface RulerView {
  readonly level: number; readonly maxLevel: number;
  /** Within the current level; `next` is null at the last one. */
  readonly xp: number; readonly next: number | null;
  readonly bonus: number; readonly perLevel: number; readonly secondBuilder: number;
  /** Levels that bring titles, and the place of the present one. */
  readonly titles: readonly number[]; readonly title: number;
  /** How many gifts wait, and what the next level brings. */
  readonly gifts: number; readonly nextGift: ChestReward | null;
  readonly xpFor: GameRules['ruler']['xp'];
}
export interface KingdomView {
  readonly kingdomLevel: number;
  readonly ruler: RulerView;
  readonly builders: { readonly count: 1 | 2; readonly free: number };
  readonly resources: readonly ResourceView[];
  readonly nextHarvestSeconds: number;
  readonly population: number; readonly populationCap: number; readonly starving: boolean;
  readonly offlineHours: number;
  readonly buildings: readonly BuildingView[];
  /** Unknown islands. A place in the mist does not say what it is. */
  readonly isles: { readonly baon: number; readonly max: number; readonly nextSeconds: number; readonly everyMinutes: number; readonly guide: HeroId; readonly attributes: Attributes;
    readonly list: readonly { readonly id: IsleId; readonly unlockKL: number; readonly open: boolean; readonly whole: boolean; readonly done: number; readonly places: number; readonly at: number; readonly columns: number;
      readonly tiles: readonly { readonly place: Place | null; readonly clear: boolean; readonly done: boolean; readonly reach: boolean; readonly waiting: boolean; readonly battle: number | null; readonly tale: ReturnType<typeof taleAt> }[] }[] };
  readonly companions: readonly { readonly id: CompanionId; readonly here: boolean; readonly canCome: boolean; readonly joinsKL: number; readonly level: number; readonly max: number; readonly grown: boolean; readonly grownAt: number;
    /** Growth inside this level. */
    readonly have: number; readonly need: number; readonly attribute: keyof Attributes; readonly bonus: number; readonly nextBonus: number;
    readonly meal: { readonly cost: Cost; readonly refusal: Refusal | null; readonly doneToday: boolean }; readonly play: Refusal | null; readonly hero: HeroId | null }[];
  readonly heroes: readonly { /** The animal that walks beside the hero. */ readonly companion: { readonly id: CompanionId; readonly grown: boolean } | null; readonly weapon: WeaponView; /** The second outfit; null = none yet. */ readonly outfit: (OutfitProgress & { readonly need: number; readonly earns: OutfitNeed; readonly worn: boolean; readonly tried: boolean }) | null; readonly id: HeroId; readonly heroClass: HeroClass; readonly rarity: HeroRarity; readonly signature: { readonly kind: SignatureKind; readonly value: number } | null; readonly joined: boolean;
    /** null = only by summoning. */
    readonly joinsAfterStage: number | null; readonly post: GameBuildingId | null;
    /** Index of the heir this hero teaches. */
    readonly teaches: number | null; readonly sails: DestinationId | null; readonly envoyTo: FactionId | null; /** Has a duty at court or away. */ readonly busy: boolean; readonly subject: Aptitude | null; readonly leads: boolean;
    /** The troops this hero leads; null = none. */
    readonly squad: TroopType | null;
    /** The troops this hero suits best. */
    readonly suits: TroopType | null;
    /** In front of one kind of troops, from this round on. Raised together with the active skill. */
    readonly strike: { readonly kind: StrikeKind; readonly effect: number };
    readonly level: number; readonly levelCap: number;
    readonly star: number; readonly maxStar: number; /** Fragments for the next star; null = highest. */ readonly starCost: number | null; readonly starBonus: number;
    /** XP into this level, and what the next one needs. */
    readonly xp: number; readonly xpNeeded: number;
    /** Small Aral needed for the next level and for the level cap; 0 = at the cap. */
    readonly aralToNext: number; readonly aralToCap: number;
    /** The woman of the court who stands behind this hero. */
    readonly behind: { readonly her: ConsortId; readonly amount: number; readonly attributes: readonly [keyof Attributes, keyof Attributes] } | null;
    readonly attributes: Attributes; readonly skill: (SkillView & { readonly id: ActiveSkillId }) | null;
    /** Works only while leading; null = this class has none yet. */
    readonly command: (SkillView & { readonly id: CommandSkillId }) | null;
    readonly passive: SkillView & { readonly id: PassiveSkillId; /** Its strength in front of troops it does not suit. */ readonly aideEffect: number } }[];
  readonly summon: {
    readonly rates: readonly { readonly rarity: HeroRarity; readonly rate: number; readonly heroes: readonly HeroId[] }[];
    /** The guaranteed hero comes within this many summons. */
    readonly dakilaIn: number; readonly alamatIn: number;
    readonly choice: { readonly after: number; readonly left: number; readonly used: boolean };
    readonly fragments: number; readonly duplicateFragments: number; readonly maxAtOnce: number;
  };
  readonly neighbors: {
    readonly open: boolean; readonly unlockKL: number; readonly limit: number; readonly dailyGain: number;
    readonly giftGinto: number; readonly envoyDangal: number; readonly envoyMs: number; readonly festivalDangal: number; readonly festivalDays: number;
    readonly requestAt: number; readonly requestLoss: number; readonly pactAt: number; readonly pactDangal: number; readonly guestDangal: number;
    readonly decayAbove: number; readonly decayDays: number;
    readonly list: readonly {
      readonly id: FactionId; readonly ugnayan: number; readonly status: TieStatus; readonly specialty: ResourceId;
      /** Gained today, and what can still be gained. */
      readonly gained: number; readonly room: number;
      /** Ugnayan for a gift of 1, 2, ... parts, as far as it still counts today. */
      readonly gifts: readonly number[];
      readonly envoySent: boolean;
      readonly envoy: { readonly hero: HeroId; readonly worth: number; readonly secondsLeft: number; readonly progress: number } | null;
      readonly festival: { readonly gain: number; readonly refusal: Refusal | null };
      readonly request: (RequestDef & { readonly gain: number; readonly refusal: Refusal | null }) | null;
      readonly trials: readonly { readonly id: TrialId; readonly house: House | null; readonly cost: Cost; readonly stage: number | null;
        /** Petitions judged so far, and needed. */
        readonly judged: readonly [number, number] | null; readonly done: boolean; readonly refusal: Refusal | null }[];
      readonly trialsNeeded: number;
      readonly pact: boolean; readonly pactRefusal: Refusal | null;
      /** A pact and enough Ugnayan. */
      readonly allied: boolean;
      /** Who has come, or who could be invited. */
      readonly guest: { readonly hero: HeroId; readonly here: boolean; readonly refusal: Refusal | null } | null;
      readonly aid: { readonly troops: TroopType; readonly count: number };
    }[];
  };
  readonly trade: {
    /** One entry per open slot; `left` = Value Units it can still carry today. */
    readonly slots: readonly { readonly restSeconds: number; readonly left: number }[];
    readonly nextLevel: number | null; readonly restMs: number; readonly maxUnits: number; readonly dailyUnits: number; readonly best: number;
  };
  readonly sea: {
    readonly season: { readonly id: Season; readonly risk: number; readonly endsSeconds: number };
    /** Voyages possible at once; 0 = no Pantalan yet. */
    readonly slots: number; readonly used: number; readonly nextSlot: number | null;
    readonly durability: number; readonly minDurability: number; readonly maxShips: number; readonly wear: { readonly success: number; readonly failure: number };
    readonly kinds: readonly { readonly kind: ShipKind; readonly cost: Cost; readonly buildMs: number; readonly bonus: number; readonly refusal: Refusal | null }[];
    readonly places: readonly (DestinationDef & { readonly id: DestinationId; readonly unlocked: boolean })[];
    readonly ships: readonly { readonly id: number; readonly kind: ShipKind; readonly durability: number; readonly readySeconds: number;
      readonly repair: { readonly cost: Cost; readonly refusal: Refusal | null } | null;
      readonly voyage: { readonly to: DestinationId; readonly captain: HeroId; readonly chance: number; readonly secondsLeft: number; readonly progress: number } | null }[];
  };
  readonly gear: {
    /** Pandayan level. */
    readonly smithy: number; readonly limit: number; readonly maxLevel: number;
    /** What the hero at the Pandayan saves, as a fraction. */
    readonly saving: number;
    readonly slots: Readonly<Record<GearSlot, keyof Attributes>>;
    readonly craft: readonly { readonly rarity: GearRarity; readonly level: number; readonly cost: Cost; readonly main: number; readonly minor: number; readonly refusal: Refusal | null }[];
    readonly items: readonly (Omit<GearItem, 'minor'> & {
      readonly main: readonly [keyof Attributes, number]; readonly minor: readonly [keyof Attributes, number];
      readonly next: { readonly main: number; readonly minor: number } | null; readonly cost: Cost | null; readonly refusal: Refusal | null;
    })[];
  };
  readonly missions: {
    readonly unlockKL: number; readonly points: number; readonly pointsEach: number; readonly resetSeconds: number;
    readonly list: readonly { readonly id: MissionId; readonly progress: number; readonly target: number; readonly done: boolean; readonly claimed: boolean }[];
    readonly chests: readonly { readonly at: number; readonly reward: ChestReward; readonly state: 'locked' | 'ready' | 'open' }[];
    /** Daily things to claim now. */
    readonly ready: number;
    readonly week: {
      readonly resetSeconds: number; readonly reward: ChestReward; readonly ready: number;
      readonly list: readonly { readonly id: WeeklyId; readonly progress: number; readonly target: number; readonly state: 'locked' | 'open' | 'ready' | 'claimed'; readonly needsKL: number; readonly needs: GameBuildingId | null }[];
    };
    readonly login: { readonly ready: boolean; readonly days: readonly { readonly reward: ChestReward; readonly state: 'taken' | 'today' | 'later' }[] };
    readonly feats: { readonly xp: number; readonly ready: number; readonly list: readonly (Omit<FeatDef, 'kind'> & { readonly id: FeatId; readonly progress: number; readonly state: 'open' | 'ready' | 'claimed' })[] };
  };
  /** Rewarded repeat wins left, and when more come. */
  readonly repeat: { readonly left: number; readonly perDay: number; readonly max: number; readonly resetSeconds: number };
  readonly posts: {
    readonly seats: number; readonly seatsKL: readonly number[]; readonly used: number;
    /** 0 = the next appointment is free. */
    readonly freeInSeconds: number; readonly moveDangal: number;
    readonly list: readonly {
      readonly building: GameBuildingId; readonly built: boolean; readonly affinity: HeroClass; readonly bonus: PostBonus; readonly holder: HeroId | null;
      /** What each hero would add here, as a fraction. */
      readonly worth: Readonly<Record<HeroId, number>>;
    }[];
  };
  readonly consorts: Readonly<Record<ConsortId, {
    readonly age: number; readonly trust: number; readonly maxTrust: number; readonly status: 'guest' | 'friend' | 'consort';
    readonly waitSeconds: number; readonly meetEveryHours: number;
    readonly scene: Scene | null; readonly needs: NonNullable<Scene['needs']> | null;
    readonly meal: { readonly palay: number; readonly affordable: boolean; readonly count: number };
    readonly arrived: boolean; readonly arrivesAfterStage: number;
    /** What she adds to her specialty while she is consort, as a fraction. */
    readonly bonus: number;
    readonly bond: { readonly level: number; readonly points: number; readonly from: number; readonly next: number | null; readonly perLevel: number };
    readonly dates: { readonly open: boolean; readonly waitSeconds: number; readonly places: readonly { readonly id: DateId; readonly level: number; readonly unlocked: boolean; readonly cost: Partial<Readonly<Record<ResourceId, number>>>; readonly affordable: boolean; readonly evening: number }[] };
    readonly gifts: { readonly waitSeconds: number; readonly list: readonly { readonly id: GiftId; readonly cost: Partial<Readonly<Record<ResourceId, number>>>; readonly affordable: boolean; /** null until the king has seen how she takes it. */ readonly taste: Taste | null }[] };
    readonly talk: { readonly index: number; readonly level: number; readonly open: boolean } | null;
    readonly festival: boolean; readonly canDress: boolean;
    /** Talks in the streets so far, for a woman the king meets in town. */
    readonly town: { readonly done: number; readonly total: number; readonly friends: number } | null;
    /** She stays: a consort, or a friend. */
    readonly stays: boolean;
    readonly room: AtCourt; readonly title: AtCourt & { readonly bonus: number; readonly support: number };
    readonly support: { readonly amount: number; readonly attributes: readonly [keyof Attributes, keyof Attributes]; readonly hero: HeroId | null };
  }>>;
  readonly challenges: {
    readonly hard: readonly { readonly stage: number; readonly chapter: number; readonly stars: number; readonly open: boolean; readonly condition: Condition | null }[];
    readonly tower: { readonly open: boolean; readonly afterStage: number; readonly floor: number; readonly top: number; readonly tries: number; readonly maxTries: number; readonly nextBoss: number; /** The next floors and what each gives. */ readonly ahead: readonly { readonly floor: number; readonly boss: number | null; readonly prize: Prize }[] };
    readonly rematches: readonly { readonly stage: number; readonly open: boolean; readonly beaten: boolean; readonly power: number; readonly prize: Prize }[];
    readonly newWeekDays: number;
  };
  readonly tradition: { readonly id: FactionId | null; readonly bonus: number; readonly ugnayan: number; readonly raises: Readonly<Record<FactionId, ResourceId>> };
  readonly habagat: {
    /** Its week, with or without the wind. */
    readonly open: boolean; readonly days: number; readonly weeks: number; readonly bonus: number; readonly points: number; readonly ready: number; readonly weekLeft: number;
    readonly each: Readonly<Record<DestinationId, number>>;
    readonly chests: readonly { readonly at: number; readonly reward: ChestReward; readonly fragments: number; readonly flag: LookId | null; readonly state: 'open' | 'ready' | 'locked' }[];
  };
  readonly festival: {
    readonly open: boolean; readonly weeks: number; readonly daysLeft: number; readonly marks: number; readonly earned: number; readonly decree: boolean; readonly decreeAt: number; readonly decreeBonus: number;
    readonly fromPalay: number; readonly perDay: number; readonly palayEach: number; readonly hatol: number; readonly gift: number;
    readonly shop: readonly { readonly id: AniGoodId; readonly price: number; readonly left: number; readonly affordable: boolean }[];
  };
  readonly power: number;
  readonly contest: {
    readonly open: boolean; readonly unlockKL: number; readonly week: number; readonly id: ContestId; readonly points: number; readonly daysLeft: number;
    readonly each: Readonly<Partial<Record<ContestSource, number>>>;
    readonly chests: readonly { readonly at: number; readonly reward: ChestReward; readonly state: 'open' | 'ready' | 'locked' }[]; readonly ready: number;
    readonly next: readonly ContestId[];
    readonly prizes: GameRules['contest']['prizes']; readonly prized: number;
  };
  readonly banner: BannerState;
  /** Real-money packs. `refusal` says why one cannot be bought now. */
  readonly store: { readonly packs: readonly ({ readonly id: PackId; readonly refusal: Refusal | null } & PackRules)[]; readonly limits: readonly number[]; readonly limit: number; readonly days: number; readonly spent: number; readonly orders: readonly Order[] };
  readonly shop: readonly { readonly id: LookId; readonly kind: LookKind; readonly price: number | null; readonly from?: 'habagat' | 'araw'; readonly owned: boolean; readonly on: boolean }[];
  /** Letters in the order they usually come; today's note from a friend is first. */
  readonly mail: readonly { readonly id: LetterId | 'daily'; readonly from: Writer; readonly gift: ChestReward['items']; readonly read: boolean }[];
  readonly visits: {
    readonly open: boolean; readonly unlockKL: number; readonly left: number; readonly max: number; readonly everyHours: number; /** 0 = every walk is here. */ readonly nextSeconds: number;
    /** A woman out in the streets, and which talk comes next. */
    readonly woman: { readonly id: ConsortId; readonly talk: number } | null;
    readonly people: readonly { readonly id: TownId; /** In the streets now. */ readonly outside: boolean; readonly met: number; readonly story: number; readonly stories: number; readonly friend: boolean; readonly options: readonly VisitOffer[] }[];
  };
  readonly familyRules: { readonly datesAfterScenes: number; readonly festivalLevel: number; readonly dateEveryHours: number; readonly giftEveryHours: number };
  readonly moment: { readonly id: string; readonly her: ConsortId; readonly other: ConsortId | null; readonly heir: string | null; readonly waitSeconds: number; readonly options: readonly (MomentOption & { readonly affordable: boolean })[] } | null;
  readonly heirs: readonly {
    readonly name: string | null; readonly parent: ConsortId | null; readonly stage: HeirStage;
    readonly nextStage: { readonly stage: HeirStage; readonly inMs: number } | null;
    readonly aptitudes: readonly { readonly id: Aptitude; readonly value: number; readonly taught: number }[];
    readonly tutor: HeroId | null; readonly role: HeirRole | null;
    readonly renown: number; readonly title: number; /** Respect that brings the next title; null = highest. */ readonly nextTitle: number | null; readonly best: Aptitude;
    readonly journey: { readonly to: JourneyId; readonly secondsLeft: number; readonly progress: number; readonly story: number; readonly options: readonly JourneyOption[] } | null;
    /** Troops this heir may lead, and the rest still needed after the last border battle. */
    readonly cap: number; readonly restSeconds: number;
    readonly spouse: (Spouse & { readonly bonus: Partial<ProductionBonuses> }) | null;
    readonly successor: boolean; /** What this heir would add to all production as the successor. */ readonly successorWorth: number; readonly successorRefusal: Refusal | null;
    /** What this heir would add in each role, as a fraction. */
    readonly worth: Readonly<Record<HeirRole, number>>;
  }[];
  readonly journeys: readonly { readonly id: JourneyId; readonly from: 'youth' | 'adult'; readonly ms: number; readonly cost: Cost; readonly affordable: boolean }[];
  /** The next border battle. */
  readonly border: { readonly next: number; readonly top: number; readonly renown: number; readonly every: number };
  /** What the samahan rules mean on the screens; `taken` are the giant's rewards already taken. */
  readonly samahan: { readonly foundKL: number; readonly members: number; readonly helps: number; readonly helpEach: number; readonly strikes: number; readonly rewards: readonly ChestReward[]; readonly perLevel: number; readonly taken: readonly GiantClaim[];
    readonly war: Pick<WarRules, 'fighters' | 'min' | 'attacks' | 'hours' | 'perWeek' | 'rewards' | 'dangalPerStar'> & { readonly last: number } };
  readonly heirNames: readonly string[];
  /** What a match brings, by what the other heir is best at, and how good someone must be for an heir to say yes. */
  readonly marriageBonus: Readonly<Record<Aptitude, Partial<ProductionBonuses>>>; readonly admires: number;
  readonly nextHeirKL: number | null;
  readonly maxTaught: number;
  readonly army: {
    readonly available: TroopCounts; readonly wounded: TroopCounts; readonly cap: number;
    readonly nextHealSeconds: number | null;
    /** Ready troops of rank 1, 2 and 3. */
    readonly byRank: Readonly<Record<TroopType, readonly number[]>>;
    readonly stats: GameRules['battle']['troopStats'];
    readonly ranks: readonly { readonly rank: TroopRank; readonly stats: number; readonly sanayan: number; readonly open: boolean }[];
    readonly training: { readonly troops: TroopCounts; readonly rank: TroopRank; readonly from: 0 | TroopRank; readonly secondsLeft: number; readonly progress: number } | null;
    readonly firstMuster: { readonly troops: TroopCounts; readonly cost: Cost } | null;
  };
  readonly inventory: SaveDocument['inventory'];
  readonly court: {
    readonly open: boolean; readonly unlockKL: number; readonly habag: number; readonly limit: number; readonly waiting: number;
    /** null while locked or full. */
    readonly nextSeconds: number | null;
    readonly petition: { readonly id: PetitionId; readonly options: readonly (JudgmentOption & { readonly refusal: Refusal | null })[] } | null;
  };
  /** The Council after the last stage; null = the campaign is not won. `next` is the ending it would have now. */
  readonly finale: { readonly allies: readonly FactionId[]; readonly needed: number; readonly next: EndingId; readonly ending: Ending | null } | null;
  /** Choices the story has asked. */
  readonly choices: readonly { readonly id: ChoiceId; readonly afterStage: number; readonly chosen: number | null; readonly options: readonly (StoryOption & { readonly refusal: Refusal | null })[] }[];
  readonly stages: readonly {
    readonly stage: number; readonly chapter: number; readonly stars: number; readonly unlocked: boolean;
    /** The storm there: how hard these troops hit, on both sides, as a multiple. */
    readonly weather: Partial<TroopCounts> | null;
    /** Fog: in these rounds the visiting army hits with this share of its strength. */
    readonly fog: { readonly rounds: readonly number[]; readonly hit: number } | null;
    /** Burning stones: at the end of these rounds, each army loses this share. */
    readonly fire: { readonly rounds: readonly number[]; readonly loss: number } | null;
    /** Kingdom Level the chapter still needs; null = high enough. */
    readonly needsKL: number | null;
  }[];
  /** UI §22: warn before spending the last Bakal while the Minahan cannot be built yet. */
  readonly bakalReserve: number;
}

const RANKS = [1, 2, 3] as const;
const secondsLeft = (end: number, now: number): number => Math.max(0, Math.ceil((end - now) / 1000));
const fraction = (o: { startUtcMs: number; endUtcMs: number }, now: number): number =>
  o.endUtcMs <= o.startUtcMs ? 1 : Math.min(1, Math.max(0, (now - o.startUtcMs) / (o.endUtcMs - o.startUtcMs)));

function withLevel(d: SaveDocument, id: GameBuildingId, level: number): SaveDocument {
  return id === 'sanayan' || id === 'pandayan'
    ? { ...d, facilities: { ...d.facilities, [id]: level } }
    : { ...d, economy: { ...d.economy, buildings: { ...d.economy.buildings, [id]: level } } };
}

function effects(rules: GameRules, d: SaveDocument, id: GameBuildingId): [EffectName, number, number][] {
  const next = withLevel(d, id, buildingLevel(d, id) + 1);
  const produce: Partial<Record<GameBuildingId, ResourceId>> = {
    palayan: 'palay', kahuyan: 'kahoy', minahan: 'bakal', pantalan: 'ginto', bulwagan: 'dangal',
  };
  const rows: [EffectName, (s: SaveDocument) => number][] = [
    ['kingdomLevel', kingdomLevel],
    ['housing', (s) => populationCap(rules.economy, s.economy)],
    ['storage', (s) => capOf(rules, s.economy, 'palay')],
    ['offlineHours', (s) => offlineCapMs(rules.economy, s.economy.buildings.kamalig) / 3_600_000],
    ['dangalCap', (s) => capOf(rules, s.economy, 'dangal')],
    ['armyCap', (s) => armyCap(rules, s)],
    ['trainingSpeed', (s) => Math.round(rules.trainingSpeedPerLevel * 100 * Math.max(0, buildingLevel(s, 'sanayan') - 1))],
  ];
  const r = produce[id];
  if (r) rows.unshift(['perHour', (s) => productionPerHour(rules.economy, s.economy, productionBonuses(rules, s, d.lastSavedUtcMs))[r]]);
  return rows.map(([n, f]): [EffectName, number, number] => [n, f(d), f(next)]).filter(([, a, b]) => a !== b);
}

function islesView(rules: GameRules, d: SaveDocument, now: number): KingdomView['isles'] {
  const guide = isleGuide(rules, d);
  const { attributes } = commanderFor(rules, d, guide);
  const round = Object.fromEntries(Object.entries(attributes).map(([k, n]) => [k, Math.round(n)])) as unknown as Attributes;
  return {
    baon: baonLeft(rules, d, now), max: rules.isles.baon.max, nextSeconds: Math.ceil(nextBaonIn(rules, d, now) / 1000), everyMinutes: rules.isles.baon.everyMs / 60_000, guide, attributes: round,
    list: isleIds(rules).map((id) => {
      const isle = rules.isles.all[id];
      const places = placesOf(isle);
      const { tiles, at } = isleNow(rules, d, id);
      const open = isleOpen(rules, d, id);
      const w = rules.isles.columns;
      const beside = (i: number): boolean => [...tiles].some((c, k) => c === '2' && Math.abs((k % w) - (i % w)) <= 1 && Math.abs(Math.floor(k / w) - Math.floor(i / w)) <= 1);
      return {
        id, unlockKL: isle.unlockKL, open, whole: isleWhole(rules, d, id), at, columns: w,
        done: places.filter((p, i) => p !== 'sea' && p !== 'landing' && tiles[i] === '2').length, places: places.filter((p) => p !== 'sea' && p !== 'landing').length,
        tiles: places.map((p, i) => ({
          place: tiles[i] === '0' ? null : p, clear: tiles[i] !== '0' || (p === 'sea' && beside(i)), done: tiles[i] === '2', reach: open && canReach(rules, d, id, i), waiting: tiles[i] === '1',
          battle: tiles[i] === '1' && (p === 'battle' || p === 'chief') ? battleNumber(rules, id, i) : null, tale: taleAt(rules, d, id, i),
        })),
      };
    }),
  };
}

function animal(rules: GameRules, d: SaveDocument, id: CompanionId): KingdomView['companions'][number] {
  const c = d.companions?.[id];
  const r = rules.companions;
  const level = companionLevel(rules, c?.growth ?? 0);
  const from = growthAt(rules, level);
  return {
    id, here: c !== undefined, canCome: !c && kingdomLevel(d) >= r.all[id].joinsKL, joinsKL: r.all[id].joinsKL, level, max: r.max, grown: level >= r.grown, grownAt: r.grown,
    have: (c?.growth ?? 0) - from, need: growthAt(rules, level + 1) - from, attribute: r.all[id].attribute, bonus: level * r.bonus, nextBonus: (level + 1) * r.bonus,
    meal: { cost: mealCost(rules, level), refusal: checkCare(rules, d, id, 'fed') ?? null, doneToday: c?.fed != null && c.fed >= d.sweep.dayIndex }, play: checkCare(rules, d, id, 'played') ?? null, hero: c?.hero ?? null,
  };
}

function fighter(rules: GameRules, d: SaveDocument, id: HeroId): Pick<KingdomView['heroes'][number], 'companion' | 'behind' | 'weapon' | 'outfit' | 'attributes' | 'skill' | 'strike' | 'command' | 'passive' | 'level' | 'levelCap' | 'xp' | 'xpNeeded' | 'aralToNext' | 'aralToCap'> {
  const { attributes } = commanderFor(rules, d, id);
  const her = supporterOf(d, id);
  const h = rules.heroes;
  const { heroClass, rarity } = h.roster[id];
  const passive = h.passive[heroClass];
  const active = h.active[heroClass];
  const command = h.command[heroClass];
  const level = heroLevel(rules, d, id);
  const levelCap = heroLevelCap(rules, d);
  const show = (slot: SkillSlot, base: number): SkillView => {
    const at = (l: number): number => skillEffect(base, h.attributes[rarity].skillScale, l, rules.battle.skillLevelGrowth);
    const l = d.heroSkills[id][slot];
    const cost = skillCost(rules, l);
    const unlockLevel = skillUnlockLevel(rules, slot);
    return { level: l, effect: at(l), next: cost === null ? null : at(l + 1), cost, unlockLevel, unlocked: level >= unlockLevel };
  };
  const p = show('passive', rules.battle.passiveSkills[passive].base);
  const { strike } = h.roster[id];
  const own = (l: number): number => Math.min(rules.battle.squads.strikeMax, show('active', rules.battle.squads.strikes[strike]).effect * weaponStrike(rules, l));
  const o = outfitProgress(rules, d, id);
  const earns = rules.outfits[id];
  const w = d.weapons[id];
  const cost = weaponCost(rules, d, id);
  const pet = companionOf(d, id);
  return {
    companion: pet && { id: pet, grown: companionLevel(rules, d.companions![pet]!.growth) >= rules.companions.grown },
    outfit: o && earns ? { ...o, earns, worn: d.outfits[id] === true, tried: d.outfits[id] !== undefined } : null,
    weapon: { level: w, max: rules.weapons.metal.length, attributes: h.primary[heroClass], bonus: w * rules.weapons.attribute, strike: rules.weapons.strike * w, effect: own(w),
      next: cost ? { bonus: (w + 1) * rules.weapons.attribute, effect: own(w + 1), cost, refusal: checkWeapon(rules, d, id) ?? null } : null },
    strike: { kind: strike, effect: own(w) },
    passive: { id: passive, ...p, aideEffect: p.effect * rules.battle.squads.passive },
    command: command ? { id: command, ...show('command', rules.battle.commandSkills[command].base) } : null,
    behind: her && { her, amount: supportOf(rules, d, her), attributes: rules.family.support.skills[her] },
    attributes, level, levelCap, xp: Math.floor(d.heroXp[id] - xpAt(rules, level)), xpNeeded: xpToNext(rules, level),
    aralToNext: level < levelCap ? aralFor(rules, d, id, level + 1) : 0, aralToCap: aralFor(rules, d, id, levelCap), skill: active ? { id: active, ...show('active', rules.battle.activeSkills[active].base) } : null };
}

function missionsView(rules: GameRules, d: SaveDocument, resetSeconds: number): KingdomView['missions'] {
  const { unlockKL, pointsEach, pool, chests } = rules.missions;
  const points = missionPoints(rules, d);
  const list = d.missions.list.map((m) => ({ ...m, target: pool[m.id].target, done: m.progress >= pool[m.id].target }));
  const boxes = chests.map((c) => ({ ...c, state: d.missions.chests.includes(c.at) ? 'open' as const : points >= c.at ? 'ready' as const : 'locked' as const }));
  const { weekly, login } = rules.missions;
  const jobs = (Object.keys(weekly.pool) as WeeklyId[]).map((id) => {
    const { target, needsKL, needs = null } = weekly.pool[id];
    const progress = Math.min(target, weeklyProgress(d.week, id));
    const state = d.week.claimed.includes(id) ? 'claimed' as const : !weeklyOpen(rules, d, id) ? 'locked' as const : progress >= target ? 'ready' as const : 'open' as const;
    return { id, progress, target, state, needsKL, needs };
  });
  const ready = loginReady(d);
  const taken = !ready && d.login.day === 0 ? login.length : d.login.day;
  const week = { resetSeconds: resetSeconds + daysToNewWeek(d.sweep.dayIndex) * 86_400, reward: weekly.reward, ready: jobs.filter((j) => j.state === 'ready').length, list: jobs };
  const days = login.map((reward, i) => ({ reward, state: i < taken ? 'taken' as const : ready && i === taken ? 'today' as const : 'later' as const }));
  const feats = featIds(rules).map((id) => {
    const { group, target, reward } = rules.feats.all[id];
    return { id, group, target, reward, progress: d.feats.claimed.includes(id) ? target : featProgress(rules, d, id), state: d.feats.claimed.includes(id) ? 'claimed' as const : featReady(rules, d, id) ? 'ready' as const : 'open' as const };
  });
  return { feats: { xp: rules.feats.xp, ready: feats.filter((x) => x.state === 'ready').length, list: feats }, unlockKL, points, pointsEach, resetSeconds, list, chests: boxes, week, login: { ready, days }, ready: list.filter((m) => m.done && !m.claimed).length + boxes.filter((c) => c.state === 'ready').length };
}

const refusalOf = (r: Refusal | { ok: true }): Refusal | null => (r.ok ? null : r);
function neighborsView(rules: GameRules, d: SaveDocument): KingdomView['neighbors'] {
  const now = d.lastSavedUtcMs;
  const r = rules.diplomacy;
  return {
    open: kingdomLevel(d) >= r.unlockKL, unlockKL: r.unlockKL, limit: r.limit, dailyGain: r.dailyGain, giftGinto: r.gift.ginto,
    envoyDangal: r.envoy.dangal, envoyMs: r.envoy.ms, festivalDangal: r.festival.dangal, festivalDays: r.festival.everyDays, requestAt: r.status.friendlyFrom, requestLoss: -r.request.decline, pactAt: r.pact.ugnayan, pactDangal: r.pact.dangal, guestDangal: r.guest.dangal, decayAbove: r.decay.above, decayDays: r.decay.afterDays,
    list: factionIds(rules).map((id) => {
      const t = d.ties[id];
      const asks = openRequest(rules, d, id);
      const hero = t.guest ?? guestOf(rules, d, id);
      return {
        id, ugnayan: t.ugnayan, status: tieStatus(rules, t.ugnayan), specialty: r.specialty[id], gained: t.gained, room: tieRoom(rules, t),
        gifts: Array.from({ length: maxGift(rules, d, id) }, (_, i) => giftGain(rules, d, id, i + 1)), envoySent: t.envoyDay === d.sweep.dayIndex,
        envoy: t.envoy && { hero: t.envoy.hero, worth: t.envoy.worth, secondsLeft: secondsLeft(t.envoy.endUtcMs, now), progress: Math.min(1, fraction(t.envoy, now)) },
        festival: { gain: Math.min(r.festival.gain, tieRoom(rules, t)), refusal: refusalOf(holdFestival(rules, d, id)) },
        request: asks && { ...asks, gain: Math.min(r.request.accept, tieRoom(rules, t)), refusal: refusalOf(answerRequest(rules, d, id, true)) },
        trials: r.trials[id].list.map((x) => ({
          id: x.id, house: x.house ?? null, cost: x.cost ?? {}, stage: x.stage ?? null, judged: x.judged === undefined ? null : [Math.min(d.court.judged, x.judged), x.judged] as const,
          done: t.trials.includes(x.id), refusal: refusalOf(passTrial(rules, d, id, x.id)),
        })),
        trialsNeeded: r.trials[id].needed, pact: t.pact, pactRefusal: refusalOf(signPact(rules, d, id)), allied: isAllied(rules, d, id),
        guest: hero && { hero, here: t.guest !== null, refusal: refusalOf(inviteGuest(rules, d, id)) }, aid: { troops: r.aid.troops[id], count: r.aid.count },
      };
    }),
  };
}
function tradeView(rules: GameRules, d: SaveDocument): KingdomView['trade'] {
  const { slotLevels, restMs, maxUnits, dailyUnits, best } = rules.trade;
  const level = buildingLevel(d, 'pantalan');
  return {
    slots: d.trade.slots.slice(0, tradeSlots(rules, d)).map((x) => ({ restSeconds: secondsLeft(x.readyUtcMs, d.lastSavedUtcMs), left: dailyUnits - x.sent })),
    nextLevel: slotLevels.find((l) => l > level) ?? null, restMs, maxUnits, dailyUnits, best,
  };
}
export interface EnvoyChoice { readonly worth: number; readonly refusal: Refusal | null }
export const envoyChoice = (rules: GameRules, d: SaveDocument, to: FactionId, hero: HeroId): EnvoyChoice =>
  ({ worth: envoyWorth(rules, d, to, hero, d.lastSavedUtcMs), refusal: refusalOf(sendEnvoy(rules, d, to, hero, d.lastSavedUtcMs)) });
export interface TradeQuote {
  readonly amount: number; readonly received: number; readonly rate: number; readonly harbor: number; readonly ties: number; readonly heroes: number; readonly specialty: number;
  readonly refusal: Refusal | null;
}
/** `share` = the part of the largest possible amount. */
export function tradeQuote(rules: GameRules, d: SaveDocument, partner: FactionId, give: TradeGood, take: TradeGood, share: number): TradeQuote {
  const pair = { with: partner, give, take };
  const deal = { ...pair, amount: Math.floor(maxTrade(rules, d, pair, d.lastSavedUtcMs) * share) };
  return { ...tradeRate(rules, d, partner, take), amount: deal.amount, received: tradeReturn(rules, d, deal), refusal: refusalOf(trade(rules, d, deal, d.lastSavedUtcMs)) };
}
function seaView(rules: GameRules, d: SaveDocument): KingdomView['sea'] {
  const now = d.lastSavedUtcMs;
  const r = rules.sea;
  const season = seasonAt(rules, now);
  const level = buildingLevel(d, 'pantalan');
  return {
    season: { id: season, risk: r.seasonRisk[season], endsSeconds: secondsLeft(seasonEndsAt(rules, now), now) },
    slots: voyageSlots(rules, d), used: d.sea.ships.filter((x) => x.voyage).length, nextSlot: r.slotLevels.find((l) => l > level) ?? null,
    durability: r.durability, minDurability: r.minDurability, maxShips: r.maxShips, wear: r.wear,
    kinds: (Object.keys(r.ships) as ShipKind[]).map((kind) => ({ kind, cost: r.ships[kind].cost, buildMs: r.ships[kind].buildMs, bonus: r.ships[kind].seaworthy * r.chance.perSeaworthy, refusal: refusalOf(buildShip(rules, d, kind, now)) })),
    places: (Object.keys(r.places) as DestinationId[]).map((id) => ({ id, ...r.places[id], unlocked: level >= r.places[id].level })),
    ships: d.sea.ships.map((x) => ({
      id: x.id, kind: x.kind, durability: x.durability, readySeconds: secondsLeft(x.readyUtcMs, now),
      repair: x.voyage || x.durability >= r.durability ? null : { cost: repairCost(rules, x), refusal: refusalOf(repairShip(rules, d, x.id)) },
      voyage: x.voyage && { to: x.voyage.to, captain: x.voyage.captain, chance: x.voyage.chance, secondsLeft: secondsLeft(x.voyage.endUtcMs, now), progress: Math.min(1, fraction(x.voyage, now)) },
    })),
  };
}
/** What a voyage would be like with this captain, and why it cannot start. */
export interface SailQuote { readonly chance: number; readonly captain: number; readonly ship: number; readonly risk: number; readonly wind: number; readonly base: number; readonly max: number; readonly ms: number; readonly refusal: Refusal | null }
export function sailQuote(rules: GameRules, d: SaveDocument, ship: number, to: DestinationId, captain: HeroId): SailQuote {
  const kind = d.sea.ships.find((x) => x.id === ship)?.kind ?? 'balangay';
  return { ...voyageChance(rules, d, kind, to, captain, d.lastSavedUtcMs), base: rules.sea.chance.base, max: rules.sea.chance.max, ms: voyageMs(rules, to, captain), refusal: refusalOf(setSail(rules, d, ship, to, captain, d.lastSavedUtcMs)) };
}

function gearView(rules: GameRules, d: SaveDocument): KingdomView['gear'] {
  const { slots, rarity, limit, maxLevel } = rules.gear;
  return {
    slots, limit, maxLevel, smithy: buildingLevel(d, 'pandayan'), saving: postBonuses(rules, d).craftCost,
    craft: (Object.keys(rarity) as GearRarity[]).map((r) => ({ rarity: r, level: rarity[r].craftLevel, cost: craftCost(rules, d, r), main: rarity[r].main, minor: rarity[r].minor, refusal: refusalOf(craftGear(rules, d, 'sandata', r)) })),
    items: d.gear.items.map((i) => {
      const now = gearStats(rules, i);
      const cost = improveCost(rules, i);
      return { ...i, main: [slots[i.slot], now.main], minor: [i.minor, now.minor], cost, next: cost && gearStats(rules, { ...i, level: i.level + 1 }), refusal: refusalOf(improveGear(rules, d, i.id)) };
    }),
  };
}

function challengesView(rules: GameRules, d: SaveDocument): KingdomView['challenges'] {
  const { tower } = rules.challenges;
  const c = d.challenge;
  return {
    hard: rules.battle.stages.map(({ stage, chapter }) => ({ stage, chapter, stars: c.hard[stage - 1] ?? 0, open: hardOpen(rules, d, stage), condition: conditionOf(rules, 'hard', stage) })),
    tower: {
      open: towerOpen(rules, d), afterStage: tower.afterStage, floor: c.floor, top: tower.top, tries: c.tries, maxTries: tower.tries, nextBoss: (Math.floor(c.floor / tower.bossEvery) + 1) * tower.bossEvery,
      ahead: Array.from({ length: Math.min(5, tower.top - c.floor) }, (_, i) => c.floor + 1 + i).map((floor) => ({ floor, boss: floorBoss(rules, floor), prize: challengePrize(rules, d, 'tower', floor)! })),
    },
    rematches: bossStages(rules).map((stage, i) => ({ stage, open: (d.stageStars[stage - 1] ?? 0) > 0, beaten: c.beaten[i] ?? false, power: c.power[i] ?? 0, prize: challengePrize(rules, d, 'rematch', stage)! })),
    newWeekDays: daysToNewWeek(d.sweep.dayIndex) + 1,
  };
}
function habagatView(rules: GameRules, d: SaveDocument): KingdomView['habagat'] {
  const r = rules.habagat;
  const h = habagatNow(d);
  const open = habagatWeek(rules, d);
  const chests = r.chests.map(({ at, reward, fragments, flag, again }, i) => {
    const had = flag !== undefined && looksOf(d).owned.includes(flag);
    return { at, reward: had && !h.opened.includes(i) ? again ?? reward : reward, fragments, flag: flag && (!had || h.opened.includes(i)) ? flag : null, state: h.opened.includes(i) ? 'open' as const : open && habagatReady(rules, h, i) ? 'ready' as const : 'locked' as const };
  });
  return { open, days: habagatDays(rules, d), weeks: weeksToHabagat(rules, d), bonus: r.bonus, points: h.points, ready: chests.filter((c) => c.state === 'ready').length, weekLeft: daysToNewWeek(d.sweep.dayIndex) + 1, each: r.points, chests };
}

function festivalView(rules: GameRules, d: SaveDocument): KingdomView['festival'] {
  const r = rules.festival;
  const f = festivalNow(d);
  return {
    open: festivalOpen(rules, d), weeks: weeksToFestival(rules, d), daysLeft: daysToNewWeek(d.sweep.dayIndex) + 1, marks: f.marks, earned: f.earned, decree: f.decree, decreeAt: r.decreeAt, decreeBonus: r.decreeBonus,
    fromPalay: f.day === d.sweep.dayIndex ? grainMarks(rules, f.grain) : 0, perDay: r.marks.palayPerDay, palayEach: r.marks.palayEach, hatol: r.marks.hatol, gift: r.marks.gift,
    shop: (Object.keys(r.shop) as AniGoodId[]).map((id) => ({ id, price: r.shop[id].price, left: r.shop[id].reward === null && d.banner.owned ? 0 : r.shop[id].limit - (f.bought[id] ?? 0), affordable: f.marks >= r.shop[id].price })),
  };
}

function contestView(rules: GameRules, d: SaveDocument): KingdomView['contest'] {
  const r = rules.contest;
  const c = contestNow(d);
  const def = r.all[contestIn(rules, c.week)];
  const chests = def.goals.map((at, i) => ({ at, reward: r.chests[i]!, state: c.opened.includes(i) ? 'open' as const : contestChestReady(rules, c, i) ? 'ready' as const : 'locked' as const }));
  return {
    open: contestOpen(rules, d), unlockKL: r.unlockKL, week: c.week, id: contestIn(rules, c.week), points: c.points, daysLeft: daysToNewWeek(d.sweep.dayIndex) + 1, each: def.points,
    chests, ready: chests.filter((x) => x.state === 'ready').length, next: r.order.slice(1).map((_, i) => contestIn(rules, c.week + i + 1)), prizes: r.prizes, prized: c.prized,
  };
}

function mailOf(rules: GameRules, d: SaveDocument): KingdomView['mail'] {
  const friend = writerToday(rules, d);
  return [...(friend ? [{ id: 'daily' as const, from: friend, gift: rules.mail.daily, read: noteRead(d) }] : []),
    ...letters(rules, d).map((id) => ({ id, from: rules.mail.letters[id].from, gift: rules.mail.letters[id].gift, read: d.mail.read.includes(id) }))];
}

export function kingdomView(rules: GameRules, d: SaveDocument): KingdomView {
  const now = d.lastSavedUtcMs;
  const rl = rulerLevel(rules, d);
  const make = productionPerHour(rules.economy, d.economy, productionBonuses(rules, d, now));
  const eat = consumptionPerHour(rules.economy, d.economy);
  const kl = kingdomLevel(d);
  const muster = { ...NO_TROOPS, ...rules.firstMuster };
  const petition = currentPetition(rules, d);
  const heals = d.army.wounded.map((w) => w.readyUtcMs);
  const here = momentNow(rules, d, now);
  const canPay = (cost: Partial<Readonly<Record<ResourceId, number>>>): boolean => shortfall(d.economy, cost) === undefined;
  const her = womanOut(rules, d);
  const given = (what: 'room' | 'title', id: ConsortId): AtCourt => {
    const { level, cost } = rules.family[what];
    return { has: d.consorts[id][what], level, open: atCourt(rules, d, id) && bondLevel(rules, d.consorts[id].bond) >= level, cost, affordable: canPay(cost) };
  };
  return {
    kingdomLevel: kl,
    ruler: {
      level: rl, maxLevel: rules.ruler.maxLevel, xp: d.ruler.xp - rulerXpAt(rules, rl), next: rl < rules.ruler.maxLevel ? rulerXpToNext(rules, rl) : null,
      bonus: rulerBonus(rules, d), perLevel: rules.ruler.perLevel, secondBuilder: rules.ruler.secondBuilder,
      titles: rules.ruler.titles, title: rules.ruler.titles.filter((n) => n <= rl).length - 1,
      gifts: rl - d.ruler.gifts, nextGift: rl < rules.ruler.maxLevel ? rulerGift(rules, rl + 1) : null, xpFor: rules.ruler.xp,
    },
    builders: { count: builderCount(rules, d), free: buildersFree(rules, d) },
    resources: RESOURCE_IDS.map((id) => {
      const use = id === 'palay' ? eat : 0;
      return { id, amount: d.economy.resources[id], cap: capOf(rules, d.economy, id), perHour: make[id] - use, gainPerHour: make[id], usePerHour: use };
    }),
    nextHarvestSeconds: Math.ceil((rules.economy.stepMs - d.settleRemainderMs) / 1000),
    population: d.economy.population, populationCap: populationCap(rules.economy, d.economy), starving: d.economy.starving,
    offlineHours: offlineCapMs(rules.economy, d.economy.buildings.kamalig) / 3_600_000,
    buildings: (Object.keys(rules.buildings) as GameBuildingId[]).map((id) => {
      const level = buildingLevel(d, id);
      const working = buildOrders(d).find((o) => o.building === id) ?? null;
      const cost = level < rules.maxBuildingLevel ? upgradeCost(rules, id, level + 1) : {};
      const missing = shortfall(d.economy, cost);
      const refusal: Refusal | null = upgradeRequirement(rules, d, id) ?? (working || buildersFree(rules, d) < 1 ? { ok: false, code: 'BUILDER_BUSY' }
        : missing ? { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing } : null);
      return {
        id, level, secondsLeft: working ? secondsLeft(working.endUtcMs, now) : null, progress: working ? fraction(working, now) : 0,
        next: level >= rules.maxBuildingLevel ? null : {
          level: level + 1, cost, timeMs: buildMs(rules, d, id, level + 1), refusal,
          instant: id === 'sanayan' && level === 0 && !d.flags.founderSalvageGranted, effect: effects(rules, d, id),
        },
      };
    }),
    court: {
      open: kl >= rules.court.unlockKL, unlockKL: rules.court.unlockKL, habag: d.court.habag, limit: rules.court.axisLimit,
      waiting: d.court.waiting, nextSeconds: d.court.nextPetitionUtcMs === null ? null : secondsLeft(d.court.nextPetitionUtcMs, now),
      petition: petition && {
        id: petition.id as PetitionId, options: petition.options.map((o) => ({ ...o, refusal: optionRefusal(d, o) })),
      },
    },
    summon: {
      rates: (Object.keys(rules.summon.rates) as HeroRarity[]).map((rarity) => ({ rarity, rate: rules.summon.rates[rarity], heroes: summonPool(rules, rarity) })),
      dakilaIn: rules.summon.dakilaPity - d.summon.sinceDakila, alamatIn: rules.summon.alamatPity - d.summon.sinceAlamat,
      choice: { after: rules.summon.choiceAfter, left: Math.max(0, rules.summon.choiceAfter - d.summon.total), used: d.summon.choiceUsed },
      fragments: d.summon.fragments, duplicateFragments: rules.summon.duplicateFragments, maxAtOnce: rules.summon.maxAtOnce,
    },
    gear: gearView(rules, d),
    sea: seaView(rules, d),
    neighbors: neighborsView(rules, d),
    trade: tradeView(rules, d),
    missions: missionsView(rules, d, secondsLeft(nextResetUtcMs(rules, d.sweep), now)),
    repeat: { left: d.sweep.bank, perDay: rules.repeat.perDay, max: rules.repeat.bankMax, resetSeconds: secondsLeft(nextResetUtcMs(rules, d.sweep), now) },
    heroes: (Object.keys(rules.heroes.roster) as HeroId[]).map((id) => ({
      id, heroClass: rules.heroes.roster[id].heroClass, rarity: rules.heroes.roster[id].rarity, signature: rules.heroes.roster[id].signature ?? null,
      star: d.heroStars[id], maxStar: rules.heroStars.cost.length + 1, starCost: starCost(rules, d.heroStars[id]), starBonus: rules.heroStars.bonus, joined: heroJoined(rules.heroes, d, id), joinsAfterStage: rules.heroes.roster[id].joinsAfterStage, post: postOf(d, id), teaches: tutorOf(d, id), sails: d.sea.ships.find((x) => x.voyage?.captain === id)?.voyage?.to ?? null, envoyTo: factionIds(rules).find((f) => d.ties[f].envoy?.hero === id) ?? null, busy: heroBusy(d, id), subject: tutorSubject(rules, id), leads: id === d.leader, squad: TROOP_TYPES.find((t) => d.squads[t] === id) ?? null, suits: ownTroops(rules, id), ...fighter(rules, d, id),
    })),
    posts: {
      seats: seatCount(rules.heroes, d), seatsKL: rules.heroes.seatsKL, used: Object.keys(d.posts.seats).length,
      freeInSeconds: Math.ceil(freeMoveIn(rules.heroes, d, now) / 1000), moveDangal: rules.heroes.moveDangal,
      list: (Object.keys(rules.heroes.posts) as GameBuildingId[]).flatMap((building) => {
        const p = rules.heroes.posts[building];
        const worth = Object.fromEntries((Object.keys(rules.heroes.roster) as HeroId[]).map((h) => [h, advisorBonus(rules.heroes, h, building, heroLevel(rules, d, h))])) as Record<HeroId, number>;
        return p ? [{ building, built: buildingLevel(d, building) > 0, ...p, holder: d.posts.seats[building] ?? null, worth }] : [];
      }),
    },
    consorts: Object.fromEntries((Object.keys(rules.consorts.people) as ConsortId[]).map((id) => {
      const b = d.consorts[id];
      const def = rules.consorts.people[id];
      const scene = nextScene(rules, d, id);
      const fam = rules.family;
      const lvl = bondLevel(rules, b.bond);
      return [id, {
        age: def.age, trust: b.trust, maxTrust: rules.consorts.maxTrust, status: b.status,
        waitSeconds: Math.ceil(meetIn(rules, d, id, now) / 1000), meetEveryHours: rules.consorts.meetEveryMs / 3_600_000,
        scene, needs: (scene && sceneNeeds(d, id, scene)) ?? null,
        meal: { palay: rules.consorts.meal.palay, affordable: d.economy.resources.palay >= rules.consorts.meal.palay, count: b.meals },
        arrived: arrived(rules, d, id), arrivesAfterStage: def.arrivesAfterStage, bonus: consortBonus(rules, d, id, Math.max(...Object.values(def.bonus))),
        bond: { level: lvl, points: b.bond, from: fam.levels[lvl - 1] ?? 0, next: fam.levels[lvl] ?? null, perLevel: fam.bonusPerLevel },
        dates: { open: datesOpen(rules, d, id), waitSeconds: Math.ceil(dateIn(rules, d, id, now) / 1000), places: (Object.keys(fam.dates) as DateId[]).map((p) => ({ id: p, level: fam.dates[p].level, unlocked: lvl >= fam.dates[p].level, cost: fam.dates[p].cost, affordable: canPay(fam.dates[p].cost), evening: eveningOf(rules, d, id, p) })) },
        gifts: { waitSeconds: Math.ceil(giftIn(rules, d, id, now) / 1000), list: (Object.keys(fam.gifts) as GiftId[]).map((g) => ({ id: g, cost: fam.gifts[g], affordable: canPay(fam.gifts[g]), taste: b.gifts.includes(g) ? tasteOf(rules, id, g) : null })) },
        talk: nextTalk(rules, d, id), festival: b.festival, canDress: canDress(rules, d, id),
        town: def.town ? { done: b.street, total: def.town.talks.length, friends: def.town.friends } : null, stays: atCourt(rules, d, id),
        room: given('room', id), title: { ...given('title', id), bonus: fam.title.bonus, support: fam.title.support },
        support: { amount: supportOf(rules, d, id), attributes: fam.support.skills[id], hero: b.hero },
      }];
    })) as unknown as KingdomView['consorts'],
    challenges: challengesView(rules, d), festival: festivalView(rules, d), habagat: habagatView(rules, d), tradition: { id: d.tradition ?? null, bonus: rules.tradition.bonus, ugnayan: rules.tradition.ugnayan, raises: rules.tradition.raises }, power: kingdomPower(rules, d), contest: contestView(rules, d), banner: d.banner,
    store: { packs: packIds(rules).map((id) => ({ id, ...rules.store.packs[id], refusal: packRefusal(rules, d, id, d.lastSavedUtcMs) })), limits: rules.store.limits, limit: storeOf(rules, d).limit, days: rules.store.limitDays, spent: storeSpent(rules, d, d.lastSavedUtcMs), orders: [...storeOf(rules, d).orders].reverse() },
    shop: lookIds(rules).map((id) => ({ id, ...rules.shop.all[id], owned: looksOf(d).owned.includes(id), on: looksOf(d).on.includes(id) })),
    mail: mailOf(rules, d),
    visits: {
      open: kl >= rules.visits.unlockKL, unlockKL: rules.visits.unlockKL, left: walksLeft(rules, d, now), max: rules.visits.max, everyHours: rules.visits.everyMs / 3_600_000, nextSeconds: Math.ceil(nextWalkIn(rules, d, now) / 1000),
      woman: her && { id: her, talk: d.consorts[her].street },
      people: townIds(rules).map((id) => ({ id, outside: outside(rules, d).includes(id), met: d.visits.met[id], story: storyOf(rules, d, id), stories: rules.visits.people[id].stories.length, friend: isFriend(rules, d, id), options: visitOffers(rules, d, id) })),
    },
    familyRules: { datesAfterScenes: rules.family.datesAfterScenes, festivalLevel: rules.family.festivalDressLevel, dateEveryHours: rules.family.dateEveryMs / 3_600_000, giftEveryHours: rules.family.giftEveryMs / 3_600_000 },
    moment: here && { id: here.moment.id, her: here.her, other: here.other, heir: here.heir === null ? null : d.heirs[here.heir]?.name ?? null, waitSeconds: Math.ceil(here.waitMs / 1000), options: here.moment.options.map((o) => ({ ...o, affordable: canPay(o.cost ?? {}) })) },
    journeys: (Object.keys(rules.deeds.journeys) as JourneyId[]).map((id) => { const { from, ms, cost } = rules.deeds.journeys[id]; return { id, from, ms, cost, affordable: canPay(cost) }; }),
    border: { next: d.border + 1, top: rules.deeds.border.top, renown: rules.deeds.border.renown, every: rules.deeds.border.every },
    heirs: d.heirs.map((h, i) => {
      const order: readonly HeirStage[] = ['infant', 'child', 'youth', 'adult'];
      const stage = heirStage(rules, h, now);
      const next = order[order.indexOf(stage) + 1];
      return {
        renown: h.renown, title: titleOf(rules, h), nextTitle: rules.deeds.titles[titleOf(rules, h)] ?? null, best: bestAptitude(rules, h, now), cap: borderCap(rules, h, now), restSeconds: secondsLeft(now + restIn(rules, h, now), now),
        spouse: h.spouse ? { ...h.spouse, bonus: rules.marriage.bonus[h.spouse.best] } : null,
        successor: d.successor === i, successorWorth: titleOf(rules, h) * rules.deeds.successorPerTitle, successorRefusal: refusalOf(nameSuccessor(rules, d, i, now)),
        journey: h.journey && { to: h.journey.to, secondsLeft: secondsLeft(h.journey.endUtcMs, now), progress: Math.min(1, (now - h.journey.startUtcMs) / (h.journey.endUtcMs - h.journey.startUtcMs)), story: journeyStory(rules, d, i, h.journey.to), options: rules.deeds.journeys[h.journey.to].stories[journeyStory(rules, d, i, h.journey.to)]! },
        name: h.name, parent: h.parent, stage, tutor: h.tutor?.hero ?? null, role: h.role,
        nextStage: next ? { stage: next, inMs: Math.max(0, h.bornUtcMs + rules.heirs.stageAtMs[next] - now) } : null,
        aptitudes: APTITUDES.map((a) => { const value = aptitude(rules, h, a, now); return { id: a, value, taught: value - h.born[a] }; }),
        worth: { regent: roleWorth(rules, h, 'regent', now), marshal: roleWorth(rules, h, 'marshal', now), envoy: heirEnvoyWorth(rules, h, now) },
      };
    }),
    // A consort's own name is no longer offered; an heir who already has it keeps it.
    heirNames: rules.heirs.names.filter((n) => !d.heirs.some((h) => h.name === n) && !Object.hasOwn(rules.consorts.people, n.toLowerCase())),
    isles: islesView(rules, d, now),
    companions: companionIds(rules).map((id) => animal(rules, d, id)),
    samahan: { foundKL: rules.samahan.foundKL, members: rules.samahan.members, helps: rules.samahan.help.max, helpEach: rules.samahan.help.each, strikes: rules.samahan.giant.strikesPerDay, rewards: rules.samahan.giant.rewards, perLevel: rules.samahan.giant.perLevel, taken: d.giants ?? [], war: { ...rules.war, last: d.lastWar ?? 0 } },
    marriageBonus: rules.marriage.bonus, admires: rules.marriage.admires,
    nextHeirKL: rules.heirs.birthKL[d.heirs.length] ?? null, maxTaught: rules.heirs.maxTaught,
    army: {
      byRank: Object.fromEntries(TROOP_TYPES.map((t) => [t, rankCount(d.army.available, d.army.ranks, t)])) as unknown as Record<TroopType, readonly number[]>,
      stats: rules.battle.troopStats, ranks: RANKS.map((rank) => ({ rank, stats: rules.ranks[rank].stats, sanayan: rules.ranks[rank].sanayan, open: buildingLevel(d, 'sanayan') >= rules.ranks[rank].sanayan })),
      available: d.army.available, wounded: woundedTotal(d), cap: armyCap(rules, d),
      nextHealSeconds: heals.length > 0 ? secondsLeft(Math.min(...heals), now) : null,
      training: d.training && { troops: d.training.troops, rank: d.training.rank, from: d.training.from, secondsLeft: secondsLeft(d.training.endUtcMs, now), progress: fraction(d.training, now) },
      firstMuster: d.flags.firstMusterUsed ? null : { troops: muster, cost: trainingCost(rules, muster) },
    },
    inventory: d.inventory,
    finale: councilOpen(rules, d) ? { allies: alliesOf(rules, d), needed: rules.finale.allies.consensus, next: endingFor(rules, alliesOf(rules, d).length), ending: d.ending } : null,
    choices: (Object.keys(rules.story) as ChoiceId[]).filter((id) => d.choices[id] !== null || choiceOpen(rules, d, id))
      .map((id) => ({ id, afterStage: rules.story[id].afterStage, chosen: d.choices[id], options: rules.story[id].options.map((o) => ({ ...o, refusal: optionRefusal(d, o) })) })),
    stages: rules.battle.stages.map(({ stage, chapter, kingdomLevel: needsKL, weather, fire, fog }) => ({ stage, chapter, weather: weather ?? null, fire: fire ?? null, fog: fog ?? null, stars: d.stageStars[stage - 1] ?? 0, unlocked: stageUnlocked(rules, d, stage), needsKL: kl < needsKL ? needsKL : null })),
    bakalReserve: kl === 1 && d.economy.buildings.minahan === 0 && !buildOrders(d).some((o) => o.building === 'bahayHari')
      ? upgradeCost(rules, 'bahayHari', 2).bakal ?? 0 : 0,
  };
}

export interface TrainQuote {
  readonly cost: Cost; readonly timeMs: number; readonly missing: Cost | null; readonly bakalAfter: number;
  readonly refusal: Refusal | null; readonly max: number;
}
export function trainQuote(rules: GameRules, d: SaveDocument, type: TroopType, count: number, rank: TroopRank = 1, from: 0 | TroopRank = 0): TrainQuote {
  const troops = { ...NO_TROOPS, [type]: count };
  const cost = trainingCost(rules, troops, rank, from);
  const level = buildingLevel(d, 'sanayan');
  const { building, level: need } = rules.troops[type].requires;
  const drill = rules.ranks[rank].sanayan;
  const lacks = level < 1 ? { building: 'sanayan' as const, amount: 1 } : buildingLevel(d, building) < need ? { building, amount: need } : level < drill ? { building: 'sanayan' as const, amount: drill } : null;
  const refusal: Refusal | null = lacks ? { ok: false, code: 'NEEDS_BUILDING', ...lacks }
    : d.training ? { ok: false, code: 'TRAINING_BUSY' } : count < 1 ? { ok: false, code: 'INVALID_AMOUNT' } : null;
  const times = rules.ranks[rank].cost - (from === 0 ? 0 : rules.ranks[from].cost);
  const max = Math.min(from === 0 ? Infinity : rankCount(d.army.available, d.army.ranks, type)[from - 1]!, ...(Object.entries(rules.troops[type].cost) as [ResourceId, number][])
    .map(([k, v]) => Math.floor(Math.floor(d.economy.resources[k]) / (v * times) + 1e-9)));
  return {
    cost, timeMs: trainingTimeMs(rules, troops, Math.max(1, level), postBonuses(rules, d).trainingTime, rank, from), missing: shortfall(d.economy, cost) ?? null, refusal, max,
    bakalAfter: d.economy.resources.bakal - (cost.bakal ?? 0),
  };
}

export type Outlook = 'likely' | 'close' | 'risky';
/** What the player chooses from before any battle. */
export interface MarchView {
  readonly cap: number; readonly starving: boolean; /** Places for heroes in front of troops, and the Kingdom Level of the next one. */ readonly places: number; readonly nextPlaceKL: number | null;
  /** Rounds of each kind's special skill: the first, and how many until the next. */ readonly strikeRounds: Readonly<Record<TroopType, number>>; readonly strikeEvery: number;
  readonly formations: readonly { readonly id: FormationId; readonly atk: number; readonly def: number; readonly unlockKL: number; readonly unlocked: boolean }[];
}
export const marchView = (rules: GameRules, d: SaveDocument): MarchView => ({
  cap: armyCap(rules, d), starving: d.economy.starving, places: squadPlaces(rules, d), nextPlaceKL: rules.squadsKL[squadPlaces(rules, d)] ?? null, strikeRounds: rules.battle.squads.rounds, strikeEvery: rules.battle.squads.every,
  formations: (Object.keys(rules.battle.formations) as FormationId[]).map((id) => ({
    id, ...rules.battle.formations[id], unlockKL: rules.formationUnlockKL[id], unlocked: kingdomLevel(d) >= rules.formationUnlockKL[id],
  })),
});
export const arenaRefusal = (rules: GameRules, d: SaveDocument, o: ArenaOrder): Refusal | null => checkArmy(rules, d, { stage: 0, ...o }) ?? null;

export interface PrepView extends MarchView {
  readonly enemy: { readonly troops: TroopCounts; readonly total: number; readonly strength: number;
    /** The boss's skill, its effect and extra troop health, as fractions. */
    readonly boss: { readonly skill: ActiveSkillId; readonly effect: number; readonly health: number } | null };
  readonly reward: StageReward | null;
  /** Won with three stars and allowance left. */
  readonly sweepable: boolean;
  readonly refusal: Refusal | null; readonly outlook: Outlook | null;
  /** Troop types the kingdom can train now. */
  readonly trainable: readonly TroopType[];
  /** For each enemy troop type, the player troop type that beats it. */
  readonly counters: Readonly<Record<TroopType, TroopType>>;
}
const OUTLOOK_SAMPLES = 24;
export interface ChallengeView extends Omit<PrepView, 'reward' | 'sweepable'> { readonly prize: Prize | null; readonly condition: Condition | null; readonly formation: FormationId; readonly swiftRounds: number }

/** `outlook` replays sample battles with fixed seeds, never the real one. PROVISIONAL — NOT CANON: its thresholds. */
export function prepView(rules: GameRules, d: SaveDocument, order: BattleOrder): PrepView {
  const enemy = buildStageEnemy(rules.battle, order.stage);
  const refusal = checkBattle(rules, d, order) ?? null;
  let outlook: Outlook | null = null;
  if (!refusal) {
    const player = playerSide(rules, d, order, d.lastSavedUtcMs);
    let wins = 0;
    for (let i = 1; i <= OUTLOOK_SAMPLES; i++) {
      const r = simulate(rules.battle, { stage: order.stage, player }, i);
      if (r.winner === 'player') wins++;
    }
    outlook = outlookOf(wins);
  }
  return {
    ...marchView(rules, d), ...foeView(rules, d, enemy),
    reward: nextReward(rules, d, order.stage), sweepable: checkSweep(d, order.stage) === undefined,
    refusal, outlook,
  };
}
const outlookOf = (wins: number): Outlook => (wins >= OUTLOOK_SAMPLES * 0.9 ? 'likely' : wins >= OUTLOOK_SAMPLES * 0.4 ? 'close' : 'risky');
/** The same page for hard mode, the watchtower and rematches. */
export function challengeView(rules: GameRules, d: SaveDocument, order: ChallengeOrder): ChallengeView {
  const { mode, stage: n } = order;
  const enemy = challengeEnemy(rules, d, mode, n);
  const refusal = checkChallenge(rules, d, order, d.lastSavedUtcMs) ?? null;
  const condition = conditionOf(rules, mode, n);
  let outlook: Outlook | null = null;
  if (!refusal) {
    const player = challengeSide(rules, d, order, d.lastSavedUtcMs);
    let wins = 0;
    for (let i = 1; i <= OUTLOOK_SAMPLES; i++) {
      const r = skirmish(rules.battle, player, enemy, mode === 'hard' || mode === 'rematch' ? n : 0, i);
      if (r.winner === 'player' && (condition !== 'swift' || r.rounds <= rules.challenges.swiftRounds)) wins++;
    }
    outlook = outlookOf(wins);
  }
  return { ...marchView(rules, d), cap: challengeCap(rules, d, mode, n), ...foeView(rules, d, enemy), prize: challengePrize(rules, d, mode, n), condition, formation: enemy.formation, swiftRounds: rules.challenges.swiftRounds, refusal, outlook };
}
export interface BorderView extends Omit<ChallengeView, 'condition' | 'swiftRounds' | 'prize'> { readonly prize: ChestReward }
export function borderView(rules: GameRules, d: SaveDocument, order: BorderOrder): BorderView {
  const now = d.lastSavedUtcMs;
  const enemy = borderEnemy(rules, order.stage);
  const refusal = checkBorder(rules, d, order, now) ?? null;
  let outlook: Outlook | null = null;
  if (!refusal) {
    const player = borderSide(rules, d, order, now);
    let wins = 0;
    for (let i = 1; i <= OUTLOOK_SAMPLES; i++) if (skirmish(rules.battle, player, enemy, 0, i).winner === 'player') wins++;
    outlook = outlookOf(wins);
  }
  const h = d.heirs[order.heir];
  return { ...marchView(rules, d), cap: h ? borderCap(rules, h, now) : 0, ...foeView(rules, d, enemy), prize: borderPrize(rules, order.stage), formation: enemy.formation, refusal, outlook };
}
function foeView(rules: GameRules, d: SaveDocument, enemy: SideSetup): Pick<PrepView, 'enemy' | 'counters' | 'trainable'> {
  const beats = {} as Record<TroopType, TroopType>;
  for (const t of TROOP_TYPES) beats[rules.battle.counters[t]] = t;
  return {
    counters: beats,
    enemy: { troops: enemy.troops, total: troopTotal(enemy.troops), strength: enemy.strength,
      boss: enemy.active ? { skill: enemy.active.id, effect: skillEffect(rules.battle.activeSkills[enemy.active.id].base, enemy.active.rarityScale, enemy.active.level, rules.battle.skillLevelGrowth), health: enemy.hpBonus ?? 0 } : null },
    trainable: TROOP_TYPES.filter((t) => buildingLevel(d, 'sanayan') > 0 && buildingLevel(d, rules.troops[t].requires.building) >= rules.troops[t].requires.level),
  };
}

/** Largest army within the cap, keeping the proportions of the troops that are ready. */
function fill(available: TroopCounts, cap: number): TroopCounts {
  const total = troopTotal(available);
  if (total <= cap) return available;
  const out = { ...NO_TROOPS } as Record<TroopType, number>;
  for (const t of TROOP_TYPES) out[t] = Math.floor((available[t] * cap) / total);
  let left = cap - troopTotal(out);
  for (const t of TROOP_TYPES) while (left > 0 && out[t] < available[t]) { out[t]++; left--; }
  return out;
}
/** As many as the limit allows, the higher ranks first, each rank in its own mix. */
export function suggestedArmy(byRank: Readonly<Record<TroopType, readonly number[]>>, cap: number): TroopCounts {
  let out = NO_TROOPS;
  for (const i of [2, 1, 0]) out = addTroops(out, fill(Object.fromEntries(TROOP_TYPES.map((t) => [t, byRank[t][i] ?? 0])) as unknown as TroopCounts, cap - troopTotal(out)));
  return out;
}
export { cancelRefund };
