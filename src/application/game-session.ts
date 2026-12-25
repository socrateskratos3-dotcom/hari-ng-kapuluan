import type { TroopRank } from '../content/game/types';
import type { ChoiceId } from '../content/game/story';
import type { WarOutcome } from '../content/game/war';
import type { FormationId, TroopCounts, TroopType } from '../content/battle/types';
import type { ResourceId } from '../content/economy/types';
import type { ConsortId } from '../content/court/consorts';
import type { HeirRole, HeirStage } from '../content/court/heirs';
import type { JourneyId } from '../content/court/heir-deeds';
import type { HeroId, SkillSlot } from '../content/heroes/roster';
import type { GearRarity, GearSlot } from '../content/game/gear';
import type { LetterId } from '../content/court/mail';
import type { TownId } from '../content/court/visits';
import type { DateId, GiftId, Taste } from '../content/court/family';
import type { ChallengeMode } from '../content/game/challenges';
import type { AniGoodId } from '../content/game/festival';
import type { FactionId, TrialId } from '../content/game/diplomacy';
import type { DestinationId, ShipKind } from '../content/game/sea';
import type { FeatId } from '../content/game/feats';
import type { LookId } from '../content/game/shop';
import type { PackId } from '../content/game/store';
import type { MissionId, WeeklyId } from '../content/game/missions';
import type { GameBuildingId, GameRules } from '../content/game/types';
import {
  buyLook, showLook, packRefusal, deliverPack, setStoreLimit, chooseTradition, openHabagat, type HabagatGift, claimFeats, featIds, featReady, takeRulerGifts, rulerLevel, openContestChest, takeContestPrize, trackPower, fightBorder, nameSuccessor, sendHeir, welcomeHeir, type Homecoming, fightChallenge, proclaim, buyWithMarks, hangBanner, offerGift, goOut, hearTalk, shareMoment, answerLetter, forgeWeapon, wearOutfit, explore, answerTale, setGuide, type Explored, welcomeCompanion, careFor, walkBeside, visitPerson, wear, helpBuild, takeGiant, takeWar, wed, type Spouse, makeRoom, giveTitle, standBehind, meetInTown, type Closer, holdCouncil, type Ending, appoint, cancelUpgrade, fightStage, startTraining, startUpgrade, heirStage, judge, meet, nameHeir, productionBonuses, recall, refreshDay, sweepStage, claimAll, claimLogin, claimWeekly, claimChest, claimMission, promoteHero, upgradeSkill, decide, answerRequest, passTrial, signPact, inviteGuest, sendGift, sendEnvoy, welcomeEnvoy, holdFestival, trade, type TradeDeal, buildShip, repairShip, setSail, welcomeShip, type Landing, craftGear, improveGear, wearGear, discardGear, type GearItem, type AralSize, type Granted, summonHeroes, chooseHero, type Called, setSquad, bestSquads, setLeader, setRole, setTutor, useAral, shareMeal, troopTotal,
  type BattleReport, type Outcome, type Parting, type Refusal, type Verdict,
} from '../core/index';
import type { IsleId } from '../content/game/isles';
import type { CompanionId } from '../content/game/companions';
import { settleKingdom, type SettleKingdomResult } from './commands/settle-kingdom';
import type { Clock, SaveRepository, SeedSource } from './ports';
import { createNewSaveDocument, type SaveDocument } from './save-document';

const AUTOSAVE_MS = 30_000; // SYS §27
const WALL_JUMP_MS = 10 * 60_000; // SYS §27: larger jumps count as offline time
const WELCOME_BACK_MS = 5 * 60_000; // UI §25

export interface WelcomeBack {
  readonly awayMs: number;
  readonly creditedMs: number;
  /** Net change (harvest and tax minus food). */
  readonly change: Readonly<Record<ResourceId, number>>;
  readonly built: SettleKingdomResult['built'];
  readonly trained: TroopCounts | null;
  readonly healed: number;
  readonly petitions: number;
  readonly family: readonly Notice[];
  /** Chests given at the daily reset. */
  readonly owed: Granted | null;
}
export type SaveStatus =
  | { readonly state: 'saved'; readonly atUtcMs: number } | { readonly state: 'saving' } | { readonly state: 'failed' };
export type StartStatus =
  | { readonly status: 'ready' } | { readonly status: 'recovery_required' } | { readonly status: 'unsupported_version' };
export type Notice = { readonly type: 'envoyHome'; readonly hero: HeroId } | { readonly type: 'shipReady' } | { readonly type: 'shipHome'; readonly captain: HeroId } | { readonly type: 'built'; readonly building: GameBuildingId; readonly level: number }
  | { readonly type: 'ruler'; readonly level: number } | { readonly type: 'feat'; readonly id: FeatId } | { readonly type: 'trained'; readonly count: number } | { readonly type: 'healed'; readonly count: number }
  | { readonly type: 'chests'; readonly granted: Granted } | { readonly type: 'petition' } | { readonly type: 'heirBorn' }
  | { readonly type: 'heirHome'; readonly name: string | null }
  | { readonly type: 'heirGrown'; readonly name: string | null; readonly stage: HeirStage };

export interface SessionDeps {
  readonly rules: GameRules;
  readonly clock: Clock;
  readonly saves: SaveRepository<SaveDocument>;
  readonly seeds: SeedSource;
}

/** The running game: owns the current document, session time, every player command and saving. */
export class GameSession {
  private doc: SaveDocument | undefined;
  private anchor = { game: 0, mono: 0 };
  private lastSaveMono = 0;
  private writing: Promise<void> | undefined;
  private dirty = false;
  private status: SaveStatus = { state: 'saving' };
  private welcome: WelcomeBack | null = null;
  private clockWarning = false;
  private notices: Notice[] = [];
  constructor(private readonly d: SessionDeps) {}

  get rules(): GameRules { return this.d.rules; }
  get document(): SaveDocument {
    if (!this.doc) throw new Error('Session is not started');
    return this.doc;
  }
  get saveStatus(): SaveStatus { return this.status; }

  async start(): Promise<StartStatus> {
    const r = await this.d.saves.load();
    if (r.status === 'recovery_required' || r.status === 'unsupported_version') return { status: r.status };
    if (r.status === 'empty') await this.newGame();
    else this.open(r.document);
    return { status: 'ready' };
  }

  /** Starts over. Earlier saves are left to age out of the retained generations; none is deleted here. */
  async newGame(): Promise<void> {
    this.open(createNewSaveDocument(this.d.clock.nowUtcMs(), this.d.rules, this.d.seeds.nextSeed(), this.d.clock.utcOffsetMin()));
    await this.save();
  }

  /**
   * Session time runs on the monotonic clock from the later of the wall clock and the save, so a clock set back
   * earns nothing but does not freeze the kingdom either.
   */
  private open(doc: SaveDocument): void {
    const wall = this.d.clock.nowUtcMs();
    this.welcome = null;
    this.notices = [];
    this.doc = doc;
    this.settleTo(wall, true);
    this.anchor = { game: this.document.lastSavedUtcMs, mono: this.d.clock.monotonicMs() };
  }

  private settleTo(now: number, offline: boolean): void {
    const before = this.document;
    const r = settleKingdom(before, now, this.d.rules, productionBonuses(this.d.rules, before, before.lastSavedUtcMs));
    const day = refreshDay(this.d.rules, r.document, r.document.lastSavedUtcMs, offline ? 1 : Infinity);
    this.doc = trackPower(this.d.rules, day.state);
    if (r.clockWentBackwards) this.clockWarning = true;
    const family = [...this.familyNews(before, r.document), ...this.travelNews(r.document, before.lastSavedUtcMs)];
    this.rose(before);
    if (offline && r.elapsedMs >= WELCOME_BACK_MS) {
      const change = Object.fromEntries((Object.keys(before.economy.resources) as ResourceId[])
        .map((k) => [k, r.document.economy.resources[k] - before.economy.resources[k]])) as Record<ResourceId, number>;
      this.welcome = {
        awayMs: r.elapsedMs, creditedMs: r.creditedMs, change, built: r.built, trained: r.trained, healed: troopTotal(r.healed),
        petitions: r.petitions, family, owed: day.owed,
      };
      return;
    }
    for (const b of r.built) this.notices.push({ type: 'built', ...b });
    if (r.trained) this.notices.push({ type: 'trained', count: troopTotal(r.trained) });
    this.notices.push(...family);
    if (day.owed) this.notices.push({ type: 'chests', granted: day.owed });
    if (r.petitions > 0) this.notices.push({ type: 'petition' });
    if (troopTotal(r.healed) > 0) this.notices.push({ type: 'healed', count: troopTotal(r.healed) });
  }

  /** Tells the player about a new Ruler Level and finished achievements. */
  private rose(before: SaveDocument): void {
    const level = rulerLevel(this.d.rules, this.document);
    if (level > rulerLevel(this.d.rules, before)) this.notices.push({ type: 'ruler', level });
    for (const id of featIds(this.d.rules)) if (featReady(this.d.rules, this.document, id) && !featReady(this.d.rules, before, id)) this.notices.push({ type: 'feat', id });
  }

  /** Ships finished or home, and envoys home, since `from`. */
  private travelNews(d: SaveDocument, from: number): Notice[] {
    const due = (t: number): boolean => t > from && t <= d.lastSavedUtcMs;
    const envoys = Object.values(d.ties).flatMap((t): Notice[] => (t.envoy && due(t.envoy.endUtcMs) ? [{ type: 'envoyHome', hero: t.envoy.hero }] : []));
    const heirs = d.heirs.flatMap((h): Notice[] => (h.journey && due(h.journey.endUtcMs) ? [{ type: 'heirHome', name: h.name }] : []));
    return envoys.concat(heirs,d.sea.ships.flatMap((x): Notice[] => (due(x.readyUtcMs) ? [{ type: 'shipReady' }] : x.voyage && due(x.voyage.endUtcMs) ? [{ type: 'shipHome', captain: x.voyage.captain }] : [])));
  }

  /** New heirs, and heirs who reached a new stage of life. */
  private familyNews(before: SaveDocument, after: SaveDocument): Notice[] {
    const { rules } = this.d;
    return after.heirs.flatMap((h, i): Notice[] => {
      const old = before.heirs[i];
      if (!old) return [{ type: 'heirBorn' }];
      const stage = heirStage(rules, h, after.lastSavedUtcMs);
      return stage === heirStage(rules, old, before.lastSavedUtcMs) ? [] : [{ type: 'heirGrown', name: h.name, stage }];
    });
  }

  /** Current game time. A wall clock far ahead of the session means the device slept: treat it as time away. */
  private advance(resumed = false): number {
    const mono = this.d.clock.monotonicMs();
    const wall = this.d.clock.nowUtcMs();
    const running = Math.round(this.anchor.game + mono - this.anchor.mono);
    const gap = wall - running;
    if (gap > (resumed ? 1000 : WALL_JUMP_MS)) {
      this.settleTo(wall, true);
      this.anchor = { game: wall, mono };
      return wall;
    }
    const now = Math.max(running, this.document.lastSavedUtcMs);
    this.settleTo(now, false);
    return now;
  }

  /** Call about once a second while visible. */
  tick(): void {
    const { builder, builder2, training, army, court, heirs, sweep } = this.document;
    this.advance();
    const d = this.document;
    const completed = builder !== d.builder || builder2 !== d.builder2 || training !== d.training || army !== d.army || court !== d.court || heirs !== d.heirs || sweep !== d.sweep;
    if (completed || this.d.clock.monotonicMs() - this.lastSaveMono >= AUTOSAVE_MS) void this.save();
  }
  /** Call when the app becomes visible again. */
  resume(): void { this.advance(true); }
  /** Call when the app is hidden or closed. */
  suspend(): Promise<void> { this.advance(); return this.save(); }

  takeNotices(): Notice[] { return this.notices.splice(0); }
  takeWelcomeBack(): WelcomeBack | null { const w = this.welcome; this.welcome = null; return w; }
  takeClockWarning(): boolean { const w = this.clockWarning; this.clockWarning = false; return w; }

  private commit<X>(run: (doc: SaveDocument, now: number) => Outcome<SaveDocument, X>): Outcome<SaveDocument, X> {
    const now = this.advance();
    const before = this.document;
    const r = run(before, now);
    if (r.ok) {
      this.doc = trackPower(this.d.rules, r.state);
      this.rose(before);
      void this.save();
    }
    return r;
  }
  upgrade(id: GameBuildingId): Refusal | { ok: true } { return this.commit((s, now) => startUpgrade(this.d.rules, s, id, now)); }
  cancelUpgrade(id?: GameBuildingId): Refusal | { ok: true } { return this.commit((s) => cancelUpgrade(this.d.rules, s, id)); }
  /** The gifts of every new Ruler Level. */
  takeRulerGifts(): Refusal | { ok: true; granted: Granted } { return this.commit((s) => takeRulerGifts(this.d.rules, s)); }
  train(order: TroopCounts | 'firstMuster', rank: TroopRank = 1, from: 0 | TroopRank = 0): Refusal | { ok: true } {
    return this.commit((s, now) => startTraining(this.d.rules, s, order, now, rank, from));
  }
  /** The result, casualties and reward are committed together before the battle is shown. */
  fight(stage: number, troops: TroopCounts, formation: FormationId, ally: FactionId | null = null): Refusal | { ok: true; report: BattleReport } {
    return this.commit((s, now) => fightStage(this.d.rules, s, { stage, troops, formation, ally }, now));
  }
  sendHeir(heir: number, to: JourneyId): Refusal | { ok: true } { return this.commit((s, now) => sendHeir(this.d.rules, s, heir, to, now)); }
  welcomeHeir(heir: number, option: number): Refusal | { ok: true; home: Homecoming } { return this.commit((s, now) => welcomeHeir(this.d.rules, s, heir, option, now)); }
  nameSuccessor(heir: number | null): Refusal | { ok: true } { return this.commit((s, now) => nameSuccessor(this.d.rules, s, heir, now)); }
  fightBorder(heir: number, stage: number, troops: TroopCounts, formation: FormationId): Refusal | { ok: true; report: BattleReport } {
    return this.commit((s, now) => fightBorder(this.d.rules, s, { heir, stage, troops, formation }, now));
  }
  challenge(mode: ChallengeMode, stage: number, troops: TroopCounts, formation: FormationId, ally: FactionId | null = null): Refusal | { ok: true; report: BattleReport } {
    return this.commit((s, now) => fightChallenge(this.d.rules, s, { mode, stage, troops, formation, ally }, now));
  }
  proclaim(): Refusal | { ok: true } { return this.commit((s) => proclaim(this.d.rules, s)); }
  buyWithMarks(id: AniGoodId): Refusal | { ok: true; granted: Granted } { return this.commit((s) => buyWithMarks(this.d.rules, s, id)); }
  chooseTradition(id: FactionId): Refusal | { ok: true } { return this.commit((s) => chooseTradition(this.d.rules, s, id)); }
  openHabagat(i: number): Refusal | { ok: true; gift: HabagatGift } { return this.commit((s) => openHabagat(this.d.rules, s, i)); }
  buyLook(id: LookId): Refusal | { ok: true } { return this.commit((s) => buyLook(this.d.rules, s, id)); }
  /** Null when the pack may be paid for. Ask before the payment starts. */
  packRefusal(id: PackId): Refusal | null { return packRefusal(this.d.rules, this.document, id, this.advance()); }
  /** Gives what a finished payment paid for; the same order is delivered only once. */
  deliverPack(id: PackId, order: string): Refusal | { ok: true } { return this.commit((s, now) => deliverPack(this.d.rules, s, id, order, now)); }
  setStoreLimit(limit: number): Refusal | { ok: true } { return this.commit((s) => setStoreLimit(this.d.rules, s, limit)); }
  showLook(id: LookId, on: boolean): Refusal | { ok: true } { return this.commit((s) => showLook(this.d.rules, s, id, on)); }
  hangBanner(hung: boolean): Refusal | { ok: true } { return this.commit((s) => hangBanner(this.d.rules, s, hung)); }
  setSquad(troop: TroopType, hero: HeroId | null): Refusal | { ok: true } { return this.commit((s) => setSquad(this.d.rules, s, troop, hero)); }
  bestSquads(): Refusal | { ok: true } { return this.commit((s) => ({ ok: true, state: bestSquads(this.d.rules, s) })); }
  /** The same battle without the playback. */
  sweep(stage: number, troops: TroopCounts, formation: FormationId, ally: FactionId | null = null): Refusal | { ok: true; report: BattleReport } {
    return this.commit((s, now) => sweepStage(this.d.rules, s, { stage, troops, formation, ally }, now));
  }
  judge(petitionId: string, option: number): Refusal | { ok: true; verdict: Verdict } {
    return this.commit((s, now) => judge(this.d.rules, s, petitionId, option, now));
  }
  holdCouncil(): Refusal | { ok: true; ending: Ending } { return this.commit((s) => holdCouncil(this.d.rules, s)); }
  decide(id: ChoiceId, option: number): Refusal | { ok: true; verdict: Verdict } { return this.commit((s) => decide(this.d.rules, s, id, option)); }
  appoint(building: GameBuildingId, hero: HeroId): Refusal | { ok: true } {
    return this.commit((s, now) => appoint(this.d.rules, s, building, hero, now));
  }
  recall(building: GameBuildingId): Refusal | { ok: true } { return this.commit((s) => recall(s, building)); }
  /** `path` is every choice of one finished conversation. */
  meet(id: ConsortId, scene: string, path: readonly number[]): Refusal | { ok: true; trust: number; parting: Parting } {
    return this.commit((s, now) => meet(this.d.rules, s, id, scene, path, now));
  }
  shareMeal(id: ConsortId): Refusal | { ok: true; trust: number } { return this.commit((s, now) => shareMeal(this.d.rules, s, id, now)); }
  goOut(id: ConsortId, place: DateId, answer: number): Refusal | ({ ok: true; liked: 0 | 1 | 2 } & Closer) { return this.commit((s, now) => goOut(this.d.rules, s, id, place, answer, now)); }
  offerGift(id: ConsortId, gift: GiftId): Refusal | ({ ok: true; taste: Taste } & Closer) { return this.commit((s, now) => offerGift(this.d.rules, s, id, gift, now)); }
  hearTalk(id: ConsortId): Refusal | { ok: true; gained: Partial<Readonly<Record<ResourceId, number>>> } { return this.commit((s) => hearTalk(this.d.rules, s, id)); }
  dress(id: ConsortId, festival: boolean): Refusal | { ok: true } { return this.commit((s) => wear(this.d.rules, s, id, festival)); }
  helpBuild(key: number, helps: number): Refusal | { ok: true; savedMs: number } { return this.commit((s, now) => helpBuild(this.d.rules, s, key, helps, now)); }
  takeGiant(week: number, level: number, tiers: number): Refusal | { ok: true; granted: Granted } { return this.commit((s) => takeGiant(this.d.rules, s, week, level, tiers)); }
  openContestChest(i: number): Refusal | { ok: true; granted: Granted } { return this.commit((s) => openContestChest(this.d.rules, s, i)); }
  takeContestPrize(week: number, place: number): Refusal | { ok: true; granted: Granted } { return this.commit((s) => takeContestPrize(this.d.rules, s, week, place)); }
  takeWar(war: number, outcome: WarOutcome, stars: number): Refusal | { ok: true; granted: Granted } { return this.commit((s) => takeWar(this.d.rules, s, war, outcome, stars)); }
  wed(key: number, spouse: Spouse): Refusal | { ok: true; heir: number; gained: Partial<Readonly<Record<ResourceId, number>>> } { return this.commit((s, now) => wed(this.d.rules, s, key, spouse, now)); }
  makeRoom(id: ConsortId): Refusal | { ok: true } { return this.commit((s) => makeRoom(this.d.rules, s, id)); }
  giveTitle(id: ConsortId): Refusal | { ok: true } { return this.commit((s) => giveTitle(this.d.rules, s, id)); }
  standBehind(id: ConsortId, hero: HeroId | null): Refusal | { ok: true } { return this.commit((s) => standBehind(this.d.rules, s, id, hero)); }
  meetInTown(id: ConsortId, talk: number, option: number): Refusal | { ok: true; trust: number; comes: boolean } { return this.commit((s, now) => meetInTown(this.d.rules, s, id, talk, option, now)); }
  shareMoment(id: string, option: number): Refusal | ({ ok: true; gained: Partial<Readonly<Record<ResourceId, number>>> } & Closer) { return this.commit((s, now) => shareMoment(this.d.rules, s, id, option, now)); }
  wearOutfit(id: HeroId, second: boolean): Refusal | { ok: true } { return this.commit((s) => wearOutfit(this.d.rules, s, id, second)); }
  exploreIsle(id: IsleId, tile: number): Refusal | ({ ok: true } & Explored) { return this.commit((s, now) => explore(this.d.rules, s, id, tile, now)); }
  isleTale(id: IsleId, tile: number, option: number): Refusal | { ok: true; granted: Granted; whole: Granted | null } { return this.commit((s) => answerTale(this.d.rules, s, id, tile, option)); }
  sendGuide(hero: HeroId): Refusal | { ok: true } { return this.commit((s) => setGuide(this.d.rules, s, hero)); }
  welcomeAnimal(id: CompanionId): Refusal | { ok: true } { return this.commit((s) => welcomeCompanion(this.d.rules, s, id)); }
  care(id: CompanionId, what: 'fed' | 'played'): Refusal | { ok: true; level: number; rose: boolean } { return this.commit((s) => careFor(this.d.rules, s, id, what)); }
  walkBeside(id: CompanionId, hero: HeroId | null): Refusal | { ok: true } { return this.commit((s) => walkBeside(this.d.rules, s, id, hero)); }
  forge(id: HeroId): Refusal | { ok: true; level: number } { return this.commit((s) => forgeWeapon(this.d.rules, s, id)); }
  answer(id: LetterId | 'daily'): Refusal | { ok: true; granted: Granted } { return this.commit((s) => answerLetter(this.d.rules, s, id)); }
  visit(id: TownId, story: number, option: number): Refusal | { ok: true; granted: Granted; friend: Granted | null } { return this.commit((s, now) => visitPerson(this.d.rules, s, id, story, option, now)); }
  nameHeir(heir: number, name: string): Refusal | { ok: true } { return this.commit((s) => nameHeir(this.d.rules, s, heir, name)); }
  setTutor(heir: number, hero: HeroId | null): Refusal | { ok: true } { return this.commit((s, now) => setTutor(this.d.rules, s, heir, hero, now)); }
  setLeader(hero: HeroId): Refusal | { ok: true } { return this.commit((s) => setLeader(this.d.rules, s, hero)); }
  summon(count: number): Refusal | { ok: true; called: readonly Called[] } { return this.commit((s) => summonHeroes(this.d.rules, s, count)); }
  chooseHero(hero: HeroId): Refusal | { ok: true } { return this.commit((s) => chooseHero(this.d.rules, s, hero)); }
  useAral(hero: HeroId, count: number, size: AralSize = 'small'): Refusal | { ok: true; level: number } { return this.commit((s) => useAral(this.d.rules, s, hero, count, size)); }
  promote(hero: HeroId): Refusal | { ok: true; star: number } { return this.commit((s) => promoteHero(this.d.rules, s, hero)); }
  upgradeSkill(hero: HeroId, slot: SkillSlot): Refusal | { ok: true; level: number } { return this.commit((s) => upgradeSkill(this.d.rules, s, hero, slot)); }
  craft(slot: GearSlot, rarity: GearRarity): Refusal | { ok: true; item: GearItem } { return this.commit((s) => craftGear(this.d.rules, s, slot, rarity)); }
  improve(item: number): Refusal | { ok: true; level: number } { return this.commit((s) => improveGear(this.d.rules, s, item)); }
  wear(item: number, hero: HeroId | null): Refusal | { ok: true } { return this.commit((s) => wearGear(this.d.rules, s, item, hero)); }
  discard(item: number): Refusal | { ok: true } { return this.commit((s) => discardGear(s, item)); }
  buildShip(kind: ShipKind): Refusal | { ok: true } { return this.commit((s, now) => buildShip(this.d.rules, s, kind, now)); }
  repairShip(ship: number): Refusal | { ok: true } { return this.commit((s) => repairShip(this.d.rules, s, ship)); }
  setSail(ship: number, to: DestinationId, captain: HeroId): Refusal | { ok: true } { return this.commit((s, now) => setSail(this.d.rules, s, ship, to, captain, now)); }
  welcomeShip(ship: number): Refusal | { ok: true; landing: Landing } { return this.commit((s, now) => welcomeShip(this.d.rules, s, ship, now)); }
  sendGift(to: FactionId, parts: number): Refusal | { ok: true; gain: number } { return this.commit((s) => sendGift(this.d.rules, s, to, parts)); }
  sendEnvoy(to: FactionId, hero: HeroId): Refusal | { ok: true } { return this.commit((s, now) => sendEnvoy(this.d.rules, s, to, hero, now)); }
  welcomeEnvoy(from: FactionId): Refusal | { ok: true; gain: number; hero: HeroId } { return this.commit((s, now) => welcomeEnvoy(this.d.rules, s, from, now)); }
  holdFestival(f: FactionId): Refusal | { ok: true; gain: number } { return this.commit((s) => holdFestival(this.d.rules, s, f)); }
  answerRequest(f: FactionId, help: boolean): Refusal | { ok: true; change: number } { return this.commit((s) => answerRequest(this.d.rules, s, f, help)); }
  passTrial(f: FactionId, id: TrialId): Refusal | { ok: true } { return this.commit((s) => passTrial(this.d.rules, s, f, id)); }
  signPact(f: FactionId): Refusal | { ok: true } { return this.commit((s) => signPact(this.d.rules, s, f)); }
  inviteGuest(f: FactionId): Refusal | { ok: true; hero: HeroId } { return this.commit((s) => inviteGuest(this.d.rules, s, f)); }
  trade(deal: TradeDeal): Refusal | { ok: true; received: number } { return this.commit((s, now) => trade(this.d.rules, s, deal, now)); }
  claimMission(id: MissionId): Refusal | { ok: true } { return this.commit((s) => claimMission(this.d.rules, s, id)); }
  claimChest(at: number): Refusal | { ok: true; granted: Granted } { return this.commit((s) => claimChest(this.d.rules, s, at)); }
  claimWeekly(id: WeeklyId): Refusal | { ok: true; granted: Granted } { return this.commit((s) => claimWeekly(this.d.rules, s, id)); }
  /** One achievement, or all that are ready. */
  claimFeats(id?: FeatId): Refusal | { ok: true; granted: Granted; count: number } { return this.commit((s) => claimFeats(this.d.rules, s, id ? [id] : featIds(this.d.rules))); }
  claimLogin(): Refusal | { ok: true; granted: Granted } { return this.commit((s) => claimLogin(this.d.rules, s)); }
  claimAll(): Refusal | { ok: true; granted: Granted; chests: number } { return this.commit((s) => claimAll(this.d.rules, s)); }
  setRole(heir: number, role: HeirRole | null): Refusal | { ok: true } { return this.commit((s, now) => setRole(this.d.rules, s, heir, role, now)); }

  exportSave(): Promise<string> { this.advance(); return this.d.saves.exportText(this.document); }
  /** Replaces the running game with a verified export; throws (and changes nothing) if the text is not valid. */
  async importSave(text: string): Promise<void> {
    this.open(await this.d.saves.importText(text));
    await this.save();
  }

  /** Writes the latest document; resolves when it is stored or has failed. Calls during a write share one follow-up. */
  save(): Promise<void> {
    if (!this.doc) return Promise.resolve();
    this.dirty = true;
    this.writing ??= this.write();
    return this.writing;
  }

  private async write(): Promise<void> {
    this.lastSaveMono = this.d.clock.monotonicMs();
    try {
      while (this.dirty) {
        this.dirty = false;
        const doc = this.document;
        await this.d.saves.save(doc);
        this.status = { state: 'saved', atUtcMs: doc.lastSavedUtcMs };
      }
    } catch {
      this.status = { state: 'failed' }; // the game stays in memory; the next autosave or Retry tries again
    } finally {
      this.writing = undefined;
    }
  }
}
