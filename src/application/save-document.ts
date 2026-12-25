import type { FactionId } from '../content/game/diplomacy';
import type { TroopCounts } from '../content/battle/types';
import type { ChoiceId } from '../content/game/story';
import type { BuildingId, ResourceId } from '../content/economy/types';
import type { AniGoodId } from '../content/game/festival';
import type { ConsortId } from '../content/court/consorts';
import type { Aptitude } from '../content/court/heirs';
import type { JourneyId } from '../content/court/heir-deeds';
import type { HeroId } from '../content/heroes/roster';
import type { MissionId, WeeklyId } from '../content/game/missions';
import type { GearSlot } from '../content/game/gear';
import type { GameBuildingId, GameRules } from '../content/game/types';
import { isContest, isHabagat, isLooks, isStore, rulerLevelAt, squadPlaces, weeklyProgress,
  APTITUDES, titleOf, bondLevel, bossStages, hardOpen, towerOpen, SKILL_SLOTS, councilOpen, endingFor, factionIds, voyageSlots, TROOP_TYPES, starSpent, stageKL, arrived, supporterOf, isSpouse, isCompanions, isIsles, isGiants, assertValidEconomyState, createInitialEconomyState, buildingLevel, createInitialGameState, heirStage, heroJoined, kingdomLevel, newSweep, postOf, seatCount, tutorSubject, troopTotal, woundedTotal,
  type EconomyState, type GameState,
} from '../core/index';

/** v1: time + economy only. v2: the Release 1 game (facilities, queues, army, inventory, campaign). v3: the court. v4: court posts. v5: consorts. v6: heirs. v7: army leader. v8: hero XP. v9: daily repeat rewards. v10: lieutenants. v11: Ligaya. v12: Stage 5. v13: Chapter 2. v14: summoning. v15: hero stars and daily missions. v16: skill levels. v17: equipment. v18: ships and voyages. v19: neighbors and trade. v20: allies, Salihah and Agum. v21: Chapter 3 and its choices. v22: troop ranks. v23: Chapter 4 and the ending. v25: dates, gifts, bonds and two more consorts. v26: hard mode, the watchtower, rematches and the harvest festival. v27: six more heroes. v28: journeys, border battles and the successor. v29: a hero in front of each kind of troops. v35: Himig and Sidlak, talks in the streets, rooms, titles, and the hero each woman stands behind. v37: Chapter 5 and its choices. v38: Chapter 6 and its choices. v39: six more heroes. v42: Chapter 7 and its choices, Marilag and Luningning. */
export const SAVE_SCHEMA_VERSION = 42;

export interface SaveDocument extends GameState {
  readonly schemaVersion: number;
  readonly lastSavedUtcMs: number;
  /** Set on a backward clock; clearing rule is unspecified (see implementation report). */
  readonly clockChangeFlag: boolean;
  /** Integer in [0, stepMs) (Decision 14 §13.1 F). */
  readonly settleRemainderMs: number;
}

export class SaveValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SaveValidationError';
  }
}

export function createNewSaveDocument(nowUtcMs: number, rules: GameRules, battleSeed: number, utcOffsetMin: number): SaveDocument {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedUtcMs: nowUtcMs,
    clockChangeFlag: false,
    settleRemainderMs: 0,
    ...createInitialGameState(rules, createInitialEconomyState(rules.economy), battleSeed),
    sweep: newSweep(rules, utcOffsetMin, nowUtcMs),
  };
}

const RES: readonly ResourceId[] = ['palay', 'kahoy', 'bakal', 'ginto', 'dangal'];
const BLD: readonly BuildingId[] = [
  'bahayHari', 'palayan', 'kahuyan', 'minahan', 'pantalan', 'bulwagan', 'tahanan', 'kamalig',
];
const isRec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Strict structural validation of untrusted JSON. Throws SaveValidationError. */
export function parseSaveDocument(raw: unknown, rules: GameRules): SaveDocument {
  const fail: (m: string) => never = (m) => { throw new SaveValidationError(m); };
  if (!isRec(raw)) return fail('document is not an object');
  const { schemaVersion, lastSavedUtcMs, clockChangeFlag, settleRemainderMs, economy } = raw;
  if (schemaVersion !== SAVE_SCHEMA_VERSION) fail('unexpected schemaVersion');
  if (!Number.isInteger(lastSavedUtcMs)) fail('lastSavedUtcMs');
  if (typeof clockChangeFlag !== 'boolean') fail('clockChangeFlag');
  if (!Number.isInteger(settleRemainderMs) || (settleRemainderMs as number) < 0 ||
      (settleRemainderMs as number) >= rules.economy.stepMs) fail('settleRemainderMs out of range');
  if (!isRec(economy) || !isRec(economy.resources) || !isRec(economy.buildings)) fail('economy');
  const e = economy as Record<string, unknown>;
  const resources = e.resources as Record<string, unknown>;
  const buildings = e.buildings as Record<string, unknown>;
  for (const k of RES) if (typeof resources[k] !== 'number') fail(`resource ${k}`);
  for (const k of BLD) if (typeof buildings[k] !== 'number') fail(`building ${k}`);
  if (typeof e.population !== 'number' || typeof e.troops !== 'number' || typeof e.starving !== 'boolean') {
    fail('economy scalars');
  }
  const state = economy as unknown as EconomyState;
  try { assertValidEconomyState(state); } catch (err) { fail((err as Error).message); }
  parseGame(raw, rules, state, fail);
  return raw as unknown as SaveDocument;
}

const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const isTime = (v: unknown): v is number => Number.isSafeInteger(v);

function parseGame(raw: Record<string, unknown>, rules: GameRules, economy: EconomyState, fail: (m: string) => never): void {
  const { facilities, builder, builder2, ruler, feats, training, army, inventory, stageStars, choices, ending, flags, battleSeed, court, posts, consorts, family, visits, mail, weapons, outfits, challenge, festival, banner, heirs, successor, border, leader, squads, heroXp, sweep, summon, heroStars, heroSkills, missions, week, login, gear, sea, ties, trade, lastSavedUtcMs } = raw;
  const isLevel = (v: unknown): boolean => isCount(v) && v <= rules.maxBuildingLevel;
  const isTroops = (v: unknown): boolean => isRec(v) && TROOP_TYPES.every((t) => isCount(v[t]));
  const isRanks = (v: unknown, of: unknown): boolean => Array.isArray(v) && v.length === 2 && v.every(isTroops) && isRec(of) && TROOP_TYPES.every((t) => (v as TroopCounts[])[0]![t] + (v as TroopCounts[])[1]![t] <= (of[t] as number));
  if (!isRec(facilities) || !isLevel(facilities.sanayan) || !isLevel(facilities.pandayan)) return fail('facilities');
  if (!isRec(ruler) || !isCount(ruler.xp) || !isCount(ruler.gifts) || ruler.gifts < 1 || ruler.gifts > rulerLevelAt(rules, ruler.xp)) return fail('ruler');
  if (builder2 !== null && (!isRec(builder) || !isRec(builder2) || builder2.building === builder.building || rulerLevelAt(rules, ruler.xp) < rules.ruler.secondBuilder)) return fail('second builder');
  for (const o of [builder, builder2]) {
    if (o === null) continue;
    if (!isRec(o) || typeof o.building !== 'string' || !Object.hasOwn(rules.buildings, o.building) ||
        !isLevel(o.toLevel) || !isTime(o.startUtcMs) || !isTime(o.endUtcMs) || !isRec(o.paid)) return fail('builder');
    const b = o.building;
    const level = b === 'sanayan' || b === 'pandayan' ? facilities[b] : economy.buildings[b as BuildingId];
    if (o.toLevel !== (level as number) + 1) return fail('builder level');
    if (o.helped !== undefined && (!isCount(o.helped) || o.helped < 1 || o.helped > rules.samahan.help.max)) return fail('builder help');
    for (const [k, v] of Object.entries(o.paid)) if (!(RES as readonly string[]).includes(k) || !isCount(v)) return fail('builder cost');
  }
  if (training !== null && (!isRec(training) || !isTroops(training.troops) || ![1, 2, 3].includes(training.rank as number) || ![0, 1, 2].includes(training.from as number) || (training.from as number) >= (training.rank as number) || !isTime(training.startUtcMs) || !isTime(training.endUtcMs))) {
    return fail('training');
  }
  if (!isRec(army) || !isTroops(army.available) || !isRanks(army.ranks, army.available) || !Array.isArray(army.wounded) ||
      !army.wounded.every((w) => isRec(w) && isTroops(w.troops) && isRanks(w.ranks, w.troops) && isTime(w.readyUtcMs))) return fail('army');
  const g = raw as unknown as GameState;
  if (troopTotal(g.army.available) + troopTotal(woundedTotal(g)) !== economy.troops) return fail('troop total');
  if (!isRec(inventory) || !(['panawagan', 'aralSmall', 'aralMedium', 'aralLarge', 'husay', 'perlas', 'bituin'] as const).every((k) => isCount(inventory[k])) ||
     
      (inventory.panawagan as number) > rules.rewards.panawaganCap) return fail('inventory');
  if (!Array.isArray(stageStars) || stageStars.length !== rules.battle.stages.length ||
      !stageStars.every((v, i) => isCount(v) && v <= 3 && (v === 0 || i === 0 || (stageStars[i - 1] as number) > 0))) return fail('stageStars');
  if (!isRec(flags) || typeof flags.founderSalvageGranted !== 'boolean' || typeof flags.firstMusterUsed !== 'boolean') return fail('flags');
  if (!isCount(battleSeed) || battleSeed > 0xffffffff) return fail('battleSeed');
  const { axisLimit, maxWaiting } = rules.court;
  if (!isRec(court) || !Number.isSafeInteger(court.habag) || Math.abs(court.habag as number) > axisLimit || !isCount(court.judged) ||
      !isCount(court.waiting) || court.waiting > maxWaiting || (court.nextPetitionUtcMs !== null && !isTime(court.nextPetitionUtcMs)) ||
      (court.waiting === maxWaiting && court.nextPetitionUtcMs !== null)) return fail('court');
  if (!isRec(sea) || !isCount(sea.nextId) || !isCount(sea.seed) || sea.seed > 0xffffffff || !isCount(sea.fragments) || !Array.isArray(sea.ships) || sea.ships.length > rules.sea.maxShips ||
      (sea.ships.length > 0 && economy.buildings.pantalan < 1) || new Set(sea.ships.map((x) => (isRec(x) ? x.id : null))).size !== sea.ships.length ||
      !sea.ships.every((x) => isRec(x) && isCount(x.id) && x.id < (sea.nextId as number) && typeof x.kind === 'string' && Object.hasOwn(rules.sea.ships, x.kind) &&
        isCount(x.durability) && x.durability <= rules.sea.durability && isTime(x.readyUtcMs) && (x.voyage === null || (isRec(x.voyage) && x.durability >= rules.sea.minDurability &&
          typeof x.voyage.to === 'string' && Object.hasOwn(rules.sea.places, x.voyage.to) && typeof x.voyage.captain === 'string' && Object.hasOwn(rules.heroes.roster, x.voyage.captain) &&
          isTime(x.voyage.startUtcMs) && isTime(x.voyage.endUtcMs) && typeof x.voyage.chance === 'number' && x.voyage.chance >= 0 && x.voyage.chance <= 1 &&
          isCount(x.voyage.seed) && x.voyage.seed <= 0xffffffff && (x.voyage.feast === undefined || x.voyage.feast === true))))) return fail('sea');
  const dip = rules.diplomacy;
  const isDay = (v: unknown): boolean => v === null || Number.isInteger(v);
  if (!isRec(ties) || Object.keys(ties).length !== factionIds(rules).length || !factionIds(rules).every((f) => {
    const t = ties[f];
    return isRec(t) && Number.isInteger(t.ugnayan) && Math.abs(t.ugnayan as number) <= dip.limit && isCount(t.gained) && t.gained <= dip.dailyGain && isCount(t.gifted) && t.gifted <= Math.min(t.gained, dip.gift.perDay) &&
      isDay(t.requestDay) && isCount(t.answered) && typeof t.pact === 'boolean' && Array.isArray(t.trials) && new Set(t.trials).size === t.trials.length &&
      t.trials.every((x) => dip.trials[f].list.some((y) => y.id === x)) && (!t.pact || t.trials.length >= dip.trials[f].needed) &&
      (t.guest === null || (t.pact && typeof t.guest === 'string' && Object.hasOwn(dip.homes, t.guest) && dip.homes[t.guest as HeroId] === f &&
        rules.heroes.roster[t.guest as HeroId].joinsAfterStage === null && !(isRec(summon) && Array.isArray(summon.called) && summon.called.includes(t.guest)))) &&
      isDay(t.envoyDay) && isDay(t.festivalDay) && isDay(t.contactDay) && (t.envoy === null || (isRec(t.envoy) && typeof t.envoy.hero === 'string' && Object.hasOwn(rules.heroes.roster, t.envoy.hero) &&
        isTime(t.envoy.startUtcMs) && isTime(t.envoy.endUtcMs) && isCount(t.envoy.worth) && t.envoy.worth <= dip.limit));
  })) return fail('ties');
  if (!isRec(trade) || !Array.isArray(trade.slots) || trade.slots.length !== rules.trade.slotLevels.length ||
      !trade.slots.every((x) => isRec(x) && isTime(x.readyUtcMs) && typeof x.sent === 'number' && x.sent >= 0 && x.sent <= rules.trade.dailyUnits)) return fail('trade');
  const u = rules.summon;
  const ids = Object.keys(rules.heroes.roster) as HeroId[];
  if (!isRec(heroStars) || Object.keys(heroStars).length !== ids.length || !ids.every((id) => { const v = heroStars[id]; return isCount(v) && v >= 1 && v <= rules.heroStars.cost.length + 1; })) return fail('heroStars');
  const spent = ids.reduce((sum, id) => sum + starSpent(rules, heroStars[id] as number), 0);
  if (!isRec(summon) || !Array.isArray(summon.called) || new Set(summon.called).size !== summon.called.length ||
      !summon.called.every((h) => typeof h === 'string' && Object.hasOwn(rules.heroes.roster, h) && rules.heroes.roster[h as HeroId].joinsAfterStage === null) ||
      !isCount(summon.total) || !isCount(summon.sinceDakila) || summon.sinceDakila >= u.dakilaPity || !isCount(summon.sinceAlamat) || summon.sinceAlamat >= u.alamatPity ||
      summon.sinceDakila > summon.sinceAlamat || summon.sinceAlamat > summon.total || typeof summon.choiceUsed !== 'boolean' || (summon.choiceUsed && summon.total < u.choiceAfter) ||
      !isCount(summon.fragments) || summon.fragments + spent !== sea.fragments + (summon.total + (summon.choiceUsed ? 1 : 0) - summon.called.length) * u.duplicateFragments ||
      !isCount(summon.seed) || summon.seed > 0xffffffff) return fail('summon');
  if (!ids.every((id) => heroStars[id] === 1 || heroJoined(rules.heroes, g, id))) return fail('heroStars');
  if (!isRec(heroSkills) || Object.keys(heroSkills).length !== ids.length || !ids.every((id) => {
    const k = heroSkills[id];
    return isRec(k) && Object.keys(k).length === SKILL_SLOTS.length && SKILL_SLOTS.every((slot) => isCount(k[slot]) && k[slot] >= 1 && k[slot] <= rules.battle.maxSkillLevel &&
      (k[slot] === 1 || (heroJoined(rules.heroes, g, id) && rules.heroes[slot][rules.heroes.roster[id].heroClass] !== undefined)));
  })) return fail('heroSkills');
  const e = rules.gear;
  if (!isRec(gear) || !isCount(gear.nextId) || !isCount(gear.seed) || gear.seed > 0xffffffff || !Array.isArray(gear.items) || gear.items.length > e.limit ||
      !gear.items.every((i) => isRec(i) && isCount(i.id) && i.id < (gear.nextId as number) && typeof i.slot === 'string' && Object.hasOwn(e.slots, i.slot) &&
        typeof i.rarity === 'string' && Object.hasOwn(e.rarity, i.rarity) && isCount(i.level) && i.level <= e.maxLevel &&
        ['lakas', 'tatag', 'liksi', 'talino', 'pamumuno'].includes(i.minor as string) && i.minor !== e.slots[i.slot as GearSlot] &&
        (i.hero === null || (typeof i.hero === 'string' && Object.hasOwn(rules.heroes.roster, i.hero) && heroJoined(rules.heroes, g, i.hero as HeroId))))) return fail('gear');
  const heroes = Object.keys(rules.heroes.roster) as HeroId[];
  if (!isRec(weapons) || Object.keys(weapons).length !== heroes.length || !heroes.every((id) => isCount(weapons[id]) && weapons[id] <= rules.weapons.metal.length && (weapons[id] === 0 || heroJoined(rules.heroes, g, id)))) return fail('weapons');
  if (!isRec(outfits) || !Object.entries(outfits).every(([id, on]) => typeof on === 'boolean' && Object.hasOwn(rules.outfits, id) && heroJoined(rules.heroes, g, id as HeroId))) return fail('outfits');
  const wornAt = g.gear.items.filter((i) => i.hero !== null).map((i) => `${i.hero} ${i.slot}`);
  if (new Set(wornAt).size !== wornAt.length || new Set(g.gear.items.map((i) => i.id)).size !== g.gear.items.length) return fail('gear');
  const { pool, perDay, chests, pointsEach } = rules.missions;
  if (!isRec(missions) || !Array.isArray(missions.list) || !Array.isArray(missions.chests) || !isCount(missions.seed) || missions.seed > 0xffffffff ||
      ![0, perDay].includes(missions.list.length) || !missions.list.every((m) => isRec(m) && typeof m.id === 'string' && Object.hasOwn(pool, m.id) &&
        typeof m.progress === 'number' && m.progress >= 0 && m.progress <= pool[m.id as MissionId].target && typeof m.claimed === 'boolean' &&
        (!m.claimed || m.progress === pool[m.id as MissionId].target)) || new Set(missions.list.map((m) => (m as { id: string }).id)).size !== missions.list.length) return fail('missions');
  const points = missions.list.filter((m) => (m as { claimed: boolean }).claimed).length * pointsEach;
  if (new Set(missions.chests).size !== missions.chests.length || !missions.chests.every((c) => chests.some((x) => x.at === c) && (c as number) <= points)) return fail('missions');
  const { weekly, login: gifts } = rules.missions;
  if (!isRec(week) || !isCount(week.wins) || !isCount(week.voyages) || !isRec(week.bonds) || !Array.isArray(week.claimed) || new Set(week.claimed).size !== week.claimed.length ||
      !Object.entries(week.bonds).every(([f, n]) => factionIds(rules).includes(f as FactionId) && typeof n === 'number' && Number.isFinite(n) && n > 0) ||
      !week.claimed.every((id) => typeof id === 'string' && Object.hasOwn(weekly.pool, id) && weeklyProgress(g.week, id as WeeklyId) >= weekly.pool[id as WeeklyId].target)) return fail('week');
  if (!isRec(feats) || !isCount(feats.wins) || !isCount(feats.voyages) || feats.wins < week.wins || feats.voyages < week.voyages || !Array.isArray(feats.claimed) ||
      new Set(feats.claimed).size !== feats.claimed.length || (ruler.xp as number) < feats.claimed.length * rules.feats.xp ||
      !feats.claimed.every((id) => typeof id === 'string' && Object.hasOwn(rules.feats.all, id))) return fail('achievements');
  if (!isRec(login) || !isCount(login.day) || login.day >= gifts.length || !(login.last === null ? login.day === 0 : Number.isInteger(login.last) && (login.last as number) <= g.sweep.dayIndex)) return fail('login');
  const captains = g.sea.ships.flatMap((x) => (x.voyage ? [x.voyage.captain] : []));
  if (captains.length > voyageSlots(rules, g) || new Set(captains).size !== captains.length || !captains.every((h) => heroJoined(rules.heroes, g, h))) return fail('sea');
  const envoys = Object.values(g.ties).flatMap((t) => (t.envoy ? [t.envoy.hero] : []));
  const abroad = [...captains, ...envoys];
  if (new Set(abroad).size !== abroad.length || !envoys.every((h) => heroJoined(rules.heroes, g, h))) return fail('envoys');
  if (!isRec(posts) || !isRec(posts.seats) || (posts.lastFreeUtcMs !== null && !isTime(posts.lastFreeUtcMs))) return fail('posts');
  const seated = Object.entries(posts.seats);
  if (seated.length > seatCount(rules.heroes, g) || new Set(seated.map(([, h]) => h)).size !== seated.length ||
      !seated.every(([b, h]) => Object.hasOwn(rules.heroes.posts, b) && buildingLevel(g, b as GameBuildingId) > 0 &&
        typeof h === 'string' && Object.hasOwn(rules.heroes.roster, h) && heroJoined(rules.heroes, g, h as HeroId) && !abroad.includes(h as HeroId))) return fail('posts');
  if (typeof leader !== 'string' || !Object.hasOwn(rules.heroes.roster, leader) || !heroJoined(rules.heroes, g, leader as HeroId)) return fail('leader');
  const front = isRec(squads) ? Object.values(squads).filter((h) => h !== null) : [];
  if (!isRec(squads) || Object.keys(squads).length !== TROOP_TYPES.length || !TROOP_TYPES.every((t) => Object.hasOwn(squads, t)) || front.length > squadPlaces(rules, g) || new Set([leader, ...front]).size !== front.length + 1 ||
      !front.every((h) => typeof h === 'string' && Object.hasOwn(rules.heroes.roster, h) && heroJoined(rules.heroes, g, h as HeroId))) return fail('squads');
  const roster = Object.keys(rules.heroes.roster) as HeroId[];
  if (!isRec(heroXp) || Object.keys(heroXp).length !== roster.length ||
      !roster.every((id) => typeof heroXp[id] === 'number' && isCount(heroXp[id] / rules.repeat.heroXp) && (heroXp[id] === 0 || heroJoined(rules.heroes, g, id)))) return fail('heroXp');
  if (!isRec(sweep) || !isCount(sweep.bank) || sweep.bank > rules.repeat.bankMax || !Number.isSafeInteger(sweep.dayIndex) ||
      !Number.isSafeInteger(sweep.anchorOffsetMin) || Math.abs(sweep.anchorOffsetMin as number) > 24 * 60) return fail('sweep');
  if (!isRec(consorts) || Object.keys(consorts).length !== Object.keys(rules.consorts.people).length) return fail('consorts');
  for (const id of Object.keys(rules.consorts.people) as ConsortId[]) {
    const b = consorts[id];
    const total = rules.consorts.people[id].scenes.length;
    if (!isRec(b) || !isCount(b.trust) || b.trust > rules.consorts.maxTrust || !isCount(b.scenes) || b.scenes > total || !isCount(b.meals) ||
        (b.lastMetUtcMs !== null && !isTime(b.lastMetUtcMs)) || !['guest', 'friend', 'consort'].includes(b.status as string) ||
        (b.status === 'consort') !== (b.scenes === total) ||
        !isCount(b.street) || b.street > (rules.consorts.people[id].town?.talks.length ?? 0) || (b.street > 0 && isRec(visits) && visits.fullAtUtcMs === null) ||
        typeof b.room !== 'boolean' || typeof b.title !== 'boolean' || (b.hero !== null && !(typeof b.hero === 'string' && Object.hasOwn(rules.heroes.roster, b.hero))) ||
        (!arrived(rules, g, id) && ((b.trust !== 0 && b.street === 0) || b.scenes !== 0 || b.meals !== 0 || b.lastMetUtcMs !== null || b.status !== 'guest' || b.bond !== 0 || b.lastGiftUtcMs !== null))) return fail('consorts');
    const { gifts } = b;
    if (!isCount(b.bond) || !isCount(b.dates) || !isCount(b.talks) || typeof b.festival !== 'boolean' ||
        (b.lastDateUtcMs !== null && !isTime(b.lastDateUtcMs)) || (b.lastGiftUtcMs !== null && !isTime(b.lastGiftUtcMs)) || (b.lastDateUtcMs === null) !== (b.dates === 0) || (b.dates > 0 && b.scenes < rules.family.datesAfterScenes) ||
        !Array.isArray(gifts) || new Set(gifts).size !== gifts.length || !gifts.every((x) => typeof x === 'string' && Object.hasOwn(rules.family.gifts, x)) || (b.lastGiftUtcMs === null) !== (gifts.length === 0) ||
        b.talks > rules.family.talksAt.filter((n) => bondLevel(rules, b.bond as number) >= n).length || (b.festival && bondLevel(rules, b.bond) < rules.family.festivalDressLevel) ||
        (b.room && bondLevel(rules, b.bond) < rules.family.room.level) || (b.title && bondLevel(rules, b.bond) < rules.family.title.level) || (b.status === 'guest' && (b.room || b.title || b.hero !== null))) return fail('bond');
    if (b.hero !== null && (!heroJoined(rules.heroes, g, b.hero as HeroId) || supporterOf(g, b.hero as HeroId) !== id)) return fail('support');
  }
  if (!isRec(family) || !isCount(family.moments) || (family.lastUtcMs !== null && !isTime(family.lastUtcMs)) || (family.lastUtcMs === null) !== (family.moments === 0)) return fail('family');
  if (!isRec(mail) || !Array.isArray(mail.read) || new Set(mail.read).size !== mail.read.length || !mail.read.every((id) => typeof id === 'string' && Object.hasOwn(rules.mail.letters, id)) ||
      !(mail.day === null || (Number.isInteger(mail.day) && isRec(sweep) && (mail.day as number) <= (sweep.dayIndex as number)))) return fail('mail');
  const people = rules.visits.people;
  if (!isRec(visits) || !isRec(visits.met) || Object.keys(visits.met).length !== Object.keys(people).length || !Object.keys(people).every((id) => isCount((visits.met as Record<string, unknown>)[id])) ||
      (visits.fullAtUtcMs !== null && !isTime(visits.fullAtUtcMs)) || (visits.fullAtUtcMs === null) !== (Object.values(visits.met).every((n) => n === 0) && Object.values(g.consorts).every((b) => b.street === 0))) return fail('visits');
  const r = rules.heirs;
  const inRange = (v: unknown, max: number): boolean => isRec(v) && APTITUDES.every((a: Aptitude) => isCount(v[a]) && v[a] <= max);
  if (ending !== null && !(isRec(ending) && councilOpen(rules, raw as unknown as SaveDocument) && Array.isArray(ending.allies) && new Set(ending.allies).size === ending.allies.length &&
      ending.allies.every((f) => factionIds(rules).includes(f as FactionId)) && ending.id === endingFor(rules, ending.allies.length))) return fail('ending');
  if (!isRec(choices) || (Object.keys(rules.story) as ChoiceId[]).some((id) => choices[id] !== null && !(isCount(choices[id]) && choices[id] < rules.story[id].options.length && (stageStars[rules.story[id].afterStage - 1] ?? 0) > 0))) return fail('choices');
  const { tower, rematch } = rules.challenges;
  const bosses = bossStages(rules);
  const flag = (x: unknown): x is boolean => typeof x === 'boolean';
  if (!isRec(challenge) || !Array.isArray(challenge.hard) || challenge.hard.length !== stageStars.length || !challenge.hard.every((v, i) => isCount(v) && v <= 3 && (v === 0 || hardOpen(rules, g, i + 1))) ||
      !isCount(challenge.floor) || challenge.floor > tower.top || (challenge.floor > 0 && !towerOpen(rules, g)) || !isCount(challenge.tries) || challenge.tries > tower.tries ||
      !Array.isArray(challenge.power) || challenge.power.length !== bosses.length || !challenge.power.every((v, i) => isCount(v) && v <= rematch.maxPower && (v === 0 || (stageStars[bosses[i]! - 1] ?? 0) > 0)) ||
      !Array.isArray(challenge.beaten) || challenge.beaten.length !== bosses.length || !challenge.beaten.every((v, i) => flag(v) && (!v || (challenge.power as number[])[i]! > 0))) return fail('challenge');
  if (!isRec(festival) || (festival.week !== null && !Number.isSafeInteger(festival.week)) || !isCount(festival.marks) || !isCount(festival.earned) || !Number.isSafeInteger(festival.day) ||
      typeof festival.grain !== 'number' || !Number.isFinite(festival.grain) || festival.grain < 0 || !flag(festival.decree) || (festival.decree && festival.earned < rules.festival.decreeAt) || !isRec(festival.bought) ||
      !Object.entries(festival.bought).every(([k, n]) => Object.hasOwn(rules.festival.shop, k) && isCount(n) && n <= rules.festival.shop[k as AniGoodId].limit) ||
      festival.marks + Object.entries(festival.bought).reduce((n, [k, v]) => n + rules.festival.shop[k as AniGoodId].price * (v as number), 0) !== festival.earned) return fail('festival');
  if (!isRec(banner) || !flag(banner.owned) || !flag(banner.hung) || (banner.hung && !banner.owned)) return fail('banner');
  if (stageStars.some((v, i) => v > 0 && kingdomLevel(g) < stageKL(rules, i + 1))) return fail('stageStars');
  if (g.isles !== undefined && !isIsles(rules, g, g.isles)) return fail('isles');
  if (g.looks !== undefined && !isLooks(rules, g, g.looks)) return fail('looks');
  if (g.store !== undefined && !isStore(rules, g.store)) return fail('store');
  if (g.companions !== undefined && !isCompanions(rules, g, g.companions)) return fail('companions');
  if (g.lastWar !== undefined && (!isCount(g.lastWar) || g.lastWar < 1)) return fail('last war');
  if (g.habagat !== undefined && !isHabagat(rules, g.habagat)) return fail('habagat');
  if (g.tradition !== undefined && (typeof g.tradition !== 'string' || !Object.hasOwn(rules.tradition.raises, g.tradition))) return fail('tradition');
  if (g.contest !== undefined && !isContest(rules, g.contest)) return fail('contest');
  if (g.giants !== undefined && !isGiants(rules, g.giants)) return fail('giants');
  if (!Array.isArray(heirs) || heirs.length > r.birthKL.filter((kl) => kingdomLevel(g) >= kl).length) return fail('heirs');
  for (const h of heirs) {
    if (!isRec(h) || (h.name !== null && !r.names.includes(h.name as string)) || !isTime(h.bornUtcMs) || !inRange(h.born, 100) ||
        (h.parent !== null && !(typeof h.parent === 'string' && Object.hasOwn(rules.consorts.people, h.parent))) ||
        !inRange(h.taughtMs, r.maxTaught * r.lessonMs) ||
        (h.role !== null && !(typeof h.role === 'string' && Object.hasOwn(r.roles, h.role)))) return fail('heir');
    if (h.role !== null && heirStage(rules, h as unknown as GameState['heirs'][number], lastSavedUtcMs as number) !== 'adult') return fail('heir role');
    const age = heirStage(rules, h as unknown as GameState['heirs'][number], lastSavedUtcMs as number);
    if (!isCount(h.renown) || !isCount(h.journeys) || (h.lastBattleUtcMs !== null && !(isTime(h.lastBattleUtcMs) && age === 'adult')) || (h.name === null && (h.renown > 0 || h.journey !== null))) return fail('heir deeds');
    if (h.spouse !== undefined && (!isSpouse(rules, h.spouse) || h.name === null || age !== 'adult')) return fail('heir marriage');
    if (h.journey !== null) {
      const j = h.journey;
      if (!isRec(j) || typeof j.to !== 'string' || !Object.hasOwn(rules.deeds.journeys, j.to) || !isTime(j.startUtcMs) || !isTime(j.endUtcMs) || j.endUtcMs - j.startUtcMs !== rules.deeds.journeys[j.to as JourneyId].ms ||
          h.tutor !== null || (age !== 'adult' && age !== rules.deeds.journeys[j.to as JourneyId].from)) return fail('heir journey');
    }
    if (h.tutor !== null) {
      const id = isRec(h.tutor) && isTime(h.tutor.sinceUtcMs) ? h.tutor.hero : null;
      if (typeof id !== 'string' || !Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, g, id as HeroId) ||
          !tutorSubject(rules, id as HeroId) || postOf(g, id as HeroId) || abroad.includes(id as HeroId)) return fail('heir tutor');
    }
  }
  if (!isCount(border) || border > rules.deeds.border.top || (border > 0 && !g.heirs.some((h) => h.lastBattleUtcMs !== null))) return fail('border');
  if (successor !== null) {
    const h = isCount(successor) ? g.heirs[successor] : undefined;
    if (!h?.name || heirStage(rules, h, lastSavedUtcMs as number) !== 'adult' || titleOf(rules, h) < 1) return fail('successor');
  }
  const unique = (list: unknown[]): boolean => new Set(list).size === list.length;
  if (![g.heirs.map((h) => h.name), g.heirs.map((h) => h.role), g.heirs.map((h) => h.tutor?.hero ?? null)]
    .every((l) => unique(l.filter((x) => x !== null)))) return fail('heirs');
}
