import type { BuildingId, ResourceId } from '../content/economy/types';
import type { ConsortId } from '../content/court/consorts';
import type { Aptitude } from '../content/court/heirs';
import type { HeroId } from '../content/heroes/roster';
import type { GameBuildingId, GameRules } from '../content/game/types';
import {
  APTITUDES, TROOP_TYPES, stageKL, arrived, assertValidEconomyState, createInitialEconomyState, buildingLevel, createInitialGameState, heirStage, heroJoined, kingdomLevel, newSweep, postOf, seatCount, tutorSubject, troopTotal, woundedTotal,
  type EconomyState, type GameState,
} from '../core/index';

/** v1: time + economy only. v2: the Release 1 game (facilities, queues, army, inventory, campaign). v3: the court. v4: court posts. v5: consorts. v6: heirs. v7: army leader. v8: hero XP. v9: daily repeat rewards. v10: lieutenants. v11: Ligaya. v12: Stage 5. v13: Chapter 2. v14: summoning. */
export const SAVE_SCHEMA_VERSION = 14;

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
  const { facilities, builder, training, army, inventory, stageStars, flags, battleSeed, court, posts, consorts, heirs, leader, lieutenants, heroXp, sweep, summon, lastSavedUtcMs } = raw;
  const isLevel = (v: unknown): boolean => isCount(v) && v <= rules.maxBuildingLevel;
  const isTroops = (v: unknown): boolean => isRec(v) && TROOP_TYPES.every((t) => isCount(v[t]));
  if (!isRec(facilities) || !isLevel(facilities.sanayan) || !isLevel(facilities.pandayan)) return fail('facilities');
  if (builder !== null) {
    if (!isRec(builder) || typeof builder.building !== 'string' || !Object.hasOwn(rules.buildings, builder.building) ||
        !isLevel(builder.toLevel) || !isTime(builder.startUtcMs) || !isTime(builder.endUtcMs) || !isRec(builder.paid)) return fail('builder');
    const b = builder.building;
    const level = b === 'sanayan' || b === 'pandayan' ? facilities[b] : economy.buildings[b as BuildingId];
    if (builder.toLevel !== (level as number) + 1) return fail('builder level');
    for (const [k, v] of Object.entries(builder.paid)) if (!(RES as readonly string[]).includes(k) || !isCount(v)) return fail('builder cost');
  }
  if (training !== null && (!isRec(training) || !isTroops(training.troops) || !isTime(training.startUtcMs) || !isTime(training.endUtcMs))) {
    return fail('training');
  }
  if (!isRec(army) || !isTroops(army.available) || !Array.isArray(army.wounded) ||
      !army.wounded.every((w) => isRec(w) && isTroops(w.troops) && isTime(w.readyUtcMs))) return fail('army');
  const g = raw as unknown as GameState;
  if (troopTotal(g.army.available) + troopTotal(woundedTotal(g)) !== economy.troops) return fail('troop total');
  if (!isRec(inventory) || !isCount(inventory.panawagan) || !isCount(inventory.aralSmall) ||
      inventory.panawagan > rules.rewards.panawaganCap) return fail('inventory');
  if (!Array.isArray(stageStars) || stageStars.length !== rules.battle.stages.length ||
      !stageStars.every((v, i) => isCount(v) && v <= 3 && (v === 0 || i === 0 || (stageStars[i - 1] as number) > 0))) return fail('stageStars');
  if (!isRec(flags) || typeof flags.founderSalvageGranted !== 'boolean' || typeof flags.firstMusterUsed !== 'boolean') return fail('flags');
  if (!isCount(battleSeed) || battleSeed > 0xffffffff) return fail('battleSeed');
  const { axisLimit, maxWaiting } = rules.court;
  if (!isRec(court) || !Number.isSafeInteger(court.habag) || Math.abs(court.habag as number) > axisLimit || !isCount(court.judged) ||
      !isCount(court.waiting) || court.waiting > maxWaiting || (court.nextPetitionUtcMs !== null && !isTime(court.nextPetitionUtcMs)) ||
      (court.waiting === maxWaiting && court.nextPetitionUtcMs !== null)) return fail('court');
  const u = rules.summon;
  if (!isRec(summon) || !Array.isArray(summon.called) || new Set(summon.called).size !== summon.called.length ||
      !summon.called.every((h) => typeof h === 'string' && Object.hasOwn(rules.heroes.roster, h) && rules.heroes.roster[h as HeroId].joinsAfterStage === null) ||
      !isCount(summon.total) || !isCount(summon.sinceDakila) || summon.sinceDakila >= u.dakilaPity || !isCount(summon.sinceAlamat) || summon.sinceAlamat >= u.alamatPity ||
      summon.sinceDakila > summon.sinceAlamat || summon.sinceAlamat > summon.total || typeof summon.choiceUsed !== 'boolean' || (summon.choiceUsed && summon.total < u.choiceAfter) ||
      summon.fragments !== (summon.total + (summon.choiceUsed ? 1 : 0) - summon.called.length) * u.duplicateFragments ||
      !isCount(summon.seed) || summon.seed > 0xffffffff) return fail('summon');
  if (!isRec(posts) || !isRec(posts.seats) || (posts.lastFreeUtcMs !== null && !isTime(posts.lastFreeUtcMs))) return fail('posts');
  const seated = Object.entries(posts.seats);
  if (seated.length > seatCount(rules.heroes, g) || new Set(seated.map(([, h]) => h)).size !== seated.length ||
      !seated.every(([b, h]) => Object.hasOwn(rules.heroes.posts, b) && buildingLevel(g, b as GameBuildingId) > 0 &&
        typeof h === 'string' && Object.hasOwn(rules.heroes.roster, h) && heroJoined(rules.heroes, g, h as HeroId))) return fail('posts');
  if (typeof leader !== 'string' || !Object.hasOwn(rules.heroes.roster, leader) || !heroJoined(rules.heroes, g, leader as HeroId)) return fail('leader');
  if (!Array.isArray(lieutenants) || lieutenants.length > rules.battle.maxLieutenants || new Set([leader, ...lieutenants]).size !== lieutenants.length + 1 ||
      !lieutenants.every((h) => typeof h === 'string' && Object.hasOwn(rules.heroes.roster, h) && heroJoined(rules.heroes, g, h as HeroId))) return fail('lieutenants');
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
        (!arrived(rules, g, id) && (b.trust !== 0 || b.scenes !== 0 || b.meals !== 0 || b.lastMetUtcMs !== null || b.status !== 'guest'))) return fail('consorts');
  }
  const r = rules.heirs;
  const points = (v: unknown, max: number): boolean => isRec(v) && APTITUDES.every((a: Aptitude) => isCount(v[a]) && v[a] <= max);
  if (stageStars.some((v, i) => v > 0 && kingdomLevel(g) < stageKL(rules, i + 1))) return fail('stageStars');
  if (!Array.isArray(heirs) || heirs.length > r.birthKL.filter((kl) => kingdomLevel(g) >= kl).length) return fail('heirs');
  for (const h of heirs) {
    if (!isRec(h) || (h.name !== null && !r.names.includes(h.name as string)) || !isTime(h.bornUtcMs) || !points(h.born, 100) ||
        (h.parent !== null && !(typeof h.parent === 'string' && Object.hasOwn(rules.consorts.people, h.parent))) ||
        !points(h.taughtMs, r.maxTaught * r.lessonMs) ||
        (h.role !== null && !(typeof h.role === 'string' && Object.hasOwn(r.roles, h.role)))) return fail('heir');
    if (h.role !== null && heirStage(rules, h as unknown as GameState['heirs'][number], lastSavedUtcMs as number) !== 'adult') return fail('heir role');
    if (h.tutor !== null) {
      const id = isRec(h.tutor) && isTime(h.tutor.sinceUtcMs) ? h.tutor.hero : null;
      if (typeof id !== 'string' || !Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, g, id as HeroId) ||
          !tutorSubject(rules, id as HeroId) || postOf(g, id as HeroId)) return fail('heir tutor');
    }
  }
  const unique = (list: unknown[]): boolean => new Set(list).size === list.length;
  if (![g.heirs.map((h) => h.name), g.heirs.map((h) => h.role), g.heirs.map((h) => h.tutor?.hero ?? null)]
    .every((l) => unique(l.filter((x) => x !== null)))) return fail('heirs');
}
