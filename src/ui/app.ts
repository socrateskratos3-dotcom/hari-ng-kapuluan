import { RARITY } from './hero-text';
import { LOGO } from './gate';
import { cast, clash, endClash } from './live/clash';
import { FEAT } from './feat-text';
import { LOOK } from './shop-text';
import { shopSheet } from './screens/shop';
import { packSheet, storeSheet, type Paying } from './screens/store';
import { PACK } from './store-text';
import type { PackId, Payments } from '../application';
import { celebrate, fly, hearts, reveal } from './live/juice';
import { syncLive } from './live/live';
import { play, play as sound, setSound, soundOn, wake } from './live/sound';
import { openTitle } from './live/title';
import { arenaPrepSheet, arenaResultScreen, arenaSheet, type ArenaState } from './screens/arena';
import { habagatSheet, inChest } from './screens/habagat';
import { traditionSheet } from './screens/tradition';
import { TRADITION } from './tradition-text';
import { festivalSheet } from './screens/festival';
import { rematchesSheet, towerSheet, trialPrepSheet, trialResultScreen } from './screens/trials';
import { rankingSheet, type RankingState } from './screens/ranking';
import { CONSORT } from './consort-text';
import {
  TROOP_TYPES, borderView, type Homecoming, type JourneyId, kingdomView, envoyChoice, tradeQuote, sailQuote, challengeView, prepView, suggestedArmy, trainQuote, troopTotal,
  type AralSize, type FeatGroup, type FeatId, type LookId, type ArenaResult, type ArenaRival, type CompanionId, type IsleId, arenaRefusal, warOutcome, marchView, type BattleReport, OnlineError, type OnlinePlay, type ChiefDeed, type OnlineProblem, type Called, type MissionId, type WeeklyId, type DestinationId, type FactionId, type TradeGood, type ChoiceId, type TroopRank, type TrialId, type Verdict, type Landing, type ShipKind, type GearRarity, type GearSlot, type SkillSlot, type PetitionId, type FormationId, type GameBuildingId, type ConsortId, type DateId, type GiftId, type GameSession, type Scene, type HeirRole, type HeroId, type Refusal, type ResourceId, type TroopCounts,
  type TroopType, type WelcomeBack,
} from '../application';
import sprite from './assets/sprite.svg?raw';
import { dressUp, preloadBattle } from './art';
import { rulerSheet } from './screens/ruler';
import { missionsSheet, type MissionTab } from './screens/missions';
import { contestSheet, type ContestState, type ContestTab } from './screens/contest';
import { calledSheet, summonSheet } from './screens/summon';
import { plain, button, icon, note } from './components/parts';
import { morph } from './components/morph';
import { battleFrames, battleScreen } from './screens/battle';
import {
  armyScreen, councilSheet, campaignScreen, currentChapter, kingdomScreen, moreScreen, lineSheet, prepSheet, resultsScreen, tabBar, topBar,
} from './screens/screens';
import {
  courtScreen, decisionSheet, heroesScreen, judgeSheet, personSheet, verdictSheet, type Heard, type HeroTab,
} from './screens/court';
import {
  CONSORTS, LIKED, closingWords, dateSheet, datesSheet, eveningWords, exchangeAt, familyScreen, farewellSheet, giftWords, giftsSheet, mealWords, momentSheet, momentWords, secretWords, sharedSheet, talkSheet, type Farewell, type Shared, supportSheet,
} from './screens/family';
import { AT_COURT, GIFT, MOMENT, PLACE, TASTE } from './family-text';
import type { AniGoodId, ChallengeMode, KingdomView } from '../application';
import type { PersonId } from './screens/showcase';
import { discardSheet, gearName, itemSheet, placeSheet, smithySheet } from './screens/gear';
import { PACT, REQUEST } from './folk-text';
import { folkSheet, neighborsSheet, tradeSheet } from './screens/neighbors';
import { landingSheet, sailSheet, seaSheet } from './screens/sea';
import type { LetterId, TownId } from '../application';
import { isleGuideSheet, isleSheet, islesSheet, isleTaleSheet, type IsleNews } from './screens/isles';
import { ISLE_TALE } from './isle-text';
import { animalSheet, animalsSheet } from './screens/animals';
import { ANIMAL } from './animal-text';
import { outfitSheet } from './screens/outfit';
import { OUTFIT } from './outfit-text';
import { forged } from './screens/weapon';
import { letterSheet, mailSheet } from './screens/mail';
import { warPrepSheet, warResultScreen } from './screens/war';
import { bannerSheet, giantPrepSheet, giantResultScreen, leavingSheet, memberSheet, samahanCalls, samahanSheet, type Flag, type SamahanState, type SamahanTab } from './screens/samahan';
import { matchSheet, suitorSheet, weddingSheet, type MarriageState } from './screens/marriage';
import { metSheet, streetSheet, townSheet, visitSheet, visitedSheet, type Met, type Visited } from './screens/visits';
import { TOWNSFOLK } from './visit-text';
import { bagSheet, stewardSheet } from './screens/steward';
import { borderResultScreen, borderSheet, heirSheet, homecomingSheet, journeysSheet, toldSheet } from './screens/heirs';
import { postSheet, postsSheet } from './screens/posts';
import { buildingSheet, peopleSheet, reportSheet, resourceSheet, welcomeSheet } from './screens/sheets';
import { RES, num, BLD, HERO, noticeText, rewardText, refusalText, span } from './text';

type Tab = 'court' | 'kingdom' | 'heroes' | 'consorts' | 'campaign' | 'more';
type Ask = 'cancel' | 'import' | 'reset' | 'reset2' | 'signout' | 'unsent' | 'delete';
type Layer =
  | { readonly kind: 'army' } | { readonly kind: 'battle' } | { readonly kind: 'results' }
  | { readonly kind: 'building'; readonly id: GameBuildingId } | { readonly kind: 'resource'; readonly id: ResourceId }
  | { readonly kind: 'people' | 'ruler' } | { readonly kind: 'prep'; readonly stage: number } | { readonly kind: 'welcome'; readonly data: WelcomeBack }
  | { readonly kind: 'person'; readonly id: PersonId; readonly tab?: HeroTab } | { readonly kind: 'line'; readonly place: TroopType | 'lead' } | { readonly kind: 'talk'; readonly id: ConsortId; readonly scene: Scene; readonly path: readonly number[] }
  | { readonly kind: 'farewell'; readonly said: Farewell } | { readonly kind: 'dates' | 'gifts'; readonly id: ConsortId } | { readonly kind: 'moment' } | { readonly kind: 'shared'; readonly shared: Shared }
  | { readonly kind: 'date'; readonly id: ConsortId; readonly place: DateId; readonly evening: number }
  | { readonly kind: 'heir' | 'journeys' | 'homecoming' | 'border'; readonly index: number } | { readonly kind: 'told'; readonly index: number; readonly home: Homecoming } | { readonly kind: 'posts' } | { readonly kind: 'post'; readonly id: GameBuildingId } | { readonly kind: 'judge' } | { readonly kind: 'verdict'; readonly heard: Heard }
  | { readonly kind: 'isles' | 'isle-guide' } | { readonly kind: 'isle'; readonly id: IsleId; readonly news: IsleNews | null } | { readonly kind: 'isle-tale'; readonly id: IsleId; readonly tile: number } | { readonly kind: 'animals' } | { readonly kind: 'animal'; readonly id: CompanionId; readonly said: string | null } | { readonly kind: 'outfits'; readonly id: HeroId } | { readonly kind: 'mail' } | { readonly kind: 'letter'; readonly id: LetterId | 'daily' } | { readonly kind: 'council' } | { readonly kind: 'town' } | { readonly kind: 'visit'; readonly id: TownId } | { readonly kind: 'visited'; readonly was: Visited } | { readonly kind: 'street' | 'support'; readonly id: ConsortId } | { readonly kind: 'met'; readonly was: Met } | { readonly kind: 'samahan' | 'samahan-banner' | 'samahan-leaving' | 'giant-prep' } | { readonly kind: 'samahan-member'; readonly tag: string } | { readonly kind: 'match'; readonly index: number } | { readonly kind: 'suitor'; readonly index: number; readonly which: string } | { readonly kind: 'wedding'; readonly index: number; readonly gift: string | null }
  | { readonly kind: 'decide'; readonly id: ChoiceId; readonly verdict: Verdict | null }
  | { readonly kind: 'neighbors' } | { readonly kind: 'folk'; readonly folk: FactionId; readonly parts: number; readonly hero: HeroId }
  | { readonly kind: 'trade'; readonly folk: FactionId; readonly give: TradeGood; readonly take: TradeGood; readonly share: number }
  | { readonly kind: 'store' } | ({ readonly kind: 'pack' } & Paying) | { readonly kind: 'shop'; readonly pick: LookId } | { readonly kind: 'sea' | 'steward' | 'bag' } | { readonly kind: 'sail'; readonly ship: number; readonly to: DestinationId; readonly captain: HeroId } | { readonly kind: 'landed'; readonly landing: Landing }
  | { readonly kind: 'smithy' } | { readonly kind: 'item' | 'discard'; readonly item: number } | { readonly kind: 'place'; readonly hero: HeroId; readonly slot: GearSlot }
  | { readonly kind: 'contest'; readonly tab: ContestTab } | { readonly kind: 'missions'; readonly tab: MissionTab; readonly group?: FeatGroup } | { readonly kind: 'summon' } | { readonly kind: 'called'; readonly called: readonly Called[] }
  | { readonly kind: 'trial'; readonly mode: ChallengeMode; readonly n: number } | { readonly kind: 'tower' | 'rematches' | 'festival' | 'habagat' } | { readonly kind: 'tradition'; readonly pick: FactionId | null }
  | { readonly kind: 'arena' } | { readonly kind: 'war-prep'; readonly tag: string } | { readonly kind: 'arena-prep'; readonly rival: ArenaRival | null } | { readonly kind: 'ranking'; readonly tower: boolean } | { readonly kind: 'report' } | { readonly kind: 'ask'; readonly what: Ask };
const SCREENS: readonly Layer['kind'][] = ['army', 'battle', 'results'];

const FAMILY_ACTS: readonly string[] = ['say', 'meal', 'answer', 'offer', 'secret', 'moment-choice'];
export class App {
  private tab: Tab = 'court';
  private layers: Layer[] = [];
  private guard = false; // one browser-history entry stands for "something is open"
  private toast: { text: string; until: number } | null = null;
  /** The building whose work the player may stop. */
  private stopping: GameBuildingId | null = null;
  private pick: TroopType = 'bantay';
  private count = 0;
  /** The rank to train, and the rank to train again (0 = new troops). */
  private rank: TroopRank = 1;
  private from: 0 | TroopRank = 0;
  private army: TroopCounts = { bantay: 0, talim: 0, mamamana: 0, sagwan: 0 };
  private formation: FormationId = 'hanay';
  private choice: number | null = null;
  private report: BattleReport | null = null;
  private frames: ReturnType<typeof battleFrames> = [];
  private frame = 0;
  private speed = 1;
  private timer = 0;
  private arena: ArenaState = { view: null, busy: false, problem: null };
  private duel: ArenaResult | null = null;
  private samahan: SamahanState = { view: null, war: null, busy: false, problem: null };
  private samahanAt = 0;
  private samahanTab: SamahanTab = 'hall';
  private warOurs = false;
  private flag: Flag = { color: 0, sign: 0, open: true };
  private matches: MarriageState = { view: null, busy: false, problem: null };
  private matchesAt = 0;
  private contest: ContestState = { view: null, busy: false, problem: null };
  private ranking: RankingState = { view: null, busy: false, problem: null, naming: false };
  private opener: HTMLElement | null = null;

  /** The kingdom was opened elsewhere: nothing here may act or draw any more. */
  private stopped = false;
  private clock = 0;
  constructor(private readonly root: HTMLElement, private readonly game: GameSession, private readonly online: OnlinePlay | null = null, private readonly payments: Payments | null = null) {}

  stop(): void {
    this.stopped = true;
    window.clearInterval(this.clock);
    window.clearTimeout(this.timer);
  }

  start(): void {
    document.body.insertAdjacentHTML('afterbegin', sprite);
    this.root.addEventListener('click', (e) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-act]');
      if (this.stopped) return;
      wake();
      if (el && !(el as HTMLButtonElement).disabled) this.felt(el.dataset.act ?? '', el);
    });
    this.root.addEventListener('input', () => this.render());
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.layers.length > 0) this.back(); else this.trapFocus(e); });
    window.addEventListener('popstate', () => {
      if (!this.guard) return;
      this.guard = false;
      this.back();
    });
    this.clock = window.setInterval(() => { if (!document.hidden) this.tick(); }, 1000);
    this.welcome();
    this.render();
    openTitle(this.root, LOGO);
  }

  /** The app is visible again after being hidden. */
  resume(): void { if (this.stopped) return; this.game.resume(); this.welcome(); this.render(); }

  private tick(): void {
    this.game.tick();
    this.watchSamahan();
    this.watchMatches(kingdomView(this.game.rules, this.game.document));
    if (this.top()?.kind !== 'battle') {
      const n = this.game.takeNotices();
      if (n.length > 0) this.say(n.map(noticeText).join('. '));
      const feat = n.find((x) => x.type === 'feat');
      const rose = n.find((x) => x.type === 'ruler');
      if (rose) celebrate(this.root, 'star', `Ruler Level ${rose.level}`, rose.level === this.game.rules.ruler.secondBuilder ? 'A second builder joins you' : 'A gift waits for you');
      else if (feat) celebrate(this.root, 'cup', FEAT[feat.id][0], 'Achievement. A reward waits for you');
      this.welcome();
    }
    this.render();
  }
  private welcome(): void {
    if (this.game.takeClockWarning()) this.say('Your device clock was moved back, so no time away was counted.');
    if (this.top()?.kind === 'battle') return;
    const data = this.game.takeWelcomeBack();
    if (data) this.open({ kind: 'welcome', data });
  }

  private top(): Layer | undefined { return this.layers.at(-1); }
  private say(text: string): void { this.toast = { text, until: performance.now() + 3500 }; }
  private open(l: Layer): void {
    if (!SCREENS.includes(l.kind) && !this.sheetOpen()) this.opener = document.activeElement as HTMLElement | null;
    this.layers.push(l);
    this.syncHistory();
    this.root.dataset.fresh = '1';
  }
  private sheetOpen(): boolean { const t = this.top(); return t !== undefined && !SCREENS.includes(t.kind); }
  private back(): void {
    const t = this.layers.pop();
    if (t?.kind === 'battle') { this.finishBattle(); return; } // leaving a battle shows its result
    this.syncHistory();
    if (t?.kind === 'ranking' && this.top()?.kind === 'arena') void this.askArena();
    if (t?.kind === 'ranking' && this.top()?.kind === 'contest') void this.askContest();
    if (t?.kind === 'ranking' && this.top()?.kind === 'samahan') void this.askSamahan(null);
    this.render();
    if (!this.sheetOpen()) this.opener?.focus();
  }
  private syncHistory(): void {
    if (this.layers.length > 0 && !this.guard) { this.guard = true; history.pushState({ open: true }, ''); }
    else if (this.layers.length === 0 && this.guard) { this.guard = false; history.back(); }
  }
  /** The chapter map the player chose to look at; null = the one they are in. */
  private chapter: number | null = null;
  private home(tab: Tab): void { this.tab = tab; this.chapter = null; this.layers = []; this.syncHistory(); }

  /** The best free hero for a journey; the army's own heroes only if no one else can go. */
  private freeHero(worth: (h: HeroId) => number): HeroId {
    const free = kingdomView(this.game.rules, this.game.document).heroes.filter((h) => h.joined && !h.busy);
    return free.sort((x, y) => Number(x.leads || x.squad !== null) - Number(y.leads || y.squad !== null) || worth(y.id) - worth(x.id))[0]?.id ?? 'bagwis';
  }

  /** Asks the payment service, then gives what was paid for. */
  private async payFor(): Promise<void> {
    const t = this.top();
    if (t?.kind !== 'pack' || !t.adult || t.busy || !this.payments) return;
    const no = this.game.packRefusal(t.pack);
    if (no) { this.did(no); this.render(); return; }
    const waiting: Layer = { ...t, busy: true };
    this.layers[this.layers.length - 1] = waiting;
    this.render();
    let order: string | null = null;
    let failed = false;
    try { order = await this.payments.pay(t.pack); } catch { failed = true; }
    if (order !== null && this.did(this.game.deliverPack(t.pack, order))) {
      celebrate(this.root, 'star', PACK[t.pack][0], `${num(this.game.rules.store.packs[t.pack].perlas)} Perlas are yours`);
    } else if (order === null) this.say(failed ? 'The payment did not work. Nothing was bought.' : 'You stopped the payment. Nothing was bought.');
    this.layers = this.layers.map((l) => (l === waiting ? { ...t, adult: false } : l));
    this.render();
  }

  private did(r: Refusal | { ok: true }, done?: string): boolean {
    if (!r.ok) this.say(refusalText(r)); else if (done) this.say(done);
    this.outcome = r.ok;
    return r.ok;
  }

  /** Hearts rise when a consort feels closer, and more when the bond reaches a new level. */
  private closer(before: GameSession['document']): void {
    const was = kingdomView(this.game.rules, before).consorts;
    const is = kingdomView(this.game.rules, this.game.document).consorts;
    const up = CONSORTS.find((id) => is[id].bond.level > was[id].bond.level);
    const wed = CONSORTS.find((id) => is[id].status === 'consort' && was[id].status !== 'consort');
    if (wed) celebrate(this.root, 'flower', `${CONSORT[wed].name} is your consort`);
    else if (up) celebrate(this.root, 'flower', `Bond level ${is[up].bond.level}`, CONSORT[up].name);
    else play('rise');
    if (CONSORTS.some((id) => is[id].bond.points > was[id].bond.points)) hearts(this.root);
  }

  /** Whether the last thing the player did was allowed; null = it asked the game for nothing. */
  private outcome: boolean | null = null;
  /** Does what was tapped, then lets the player hear and see what came of it. */
  private felt(action: string, el: HTMLElement): void {
    const from = el.getBoundingClientRect();
    const before = this.game.document;
    const depth = this.layers.length;
    this.outcome = null;
    this.act(action, el);
    if (this.stopped) return;
    const [name = ''] = action.split(':');
    const now = this.game.document;
    const gained = (Object.keys(now.economy.resources) as ResourceId[]).map((id) => [id, now.economy.resources[id] - before.economy.resources[id]] as const).filter(([, n]) => n >= 5);
    if (this.outcome === false) { play('no'); el.isConnected && el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], 180); return; }
    if (this.outcome) {
      if (gained.length > 0 && !name.endsWith('fight') && !name.endsWith('-go')) fly(this.root, from, gained);
      if (now.inventory.panawagan > before.inventory.panawagan && !name.endsWith('fight') && !name.endsWith('-go')) celebrate(this.root, 'horn', 'Panawagan Token');
      else if (name === 'star') celebrate(this.root, 'star', 'A new star');
      else if (name === 'choose-hero' || name === 'guest') celebrate(this.root, 'hero', 'A hero joins you');
      else if (name === 'successor' && now.successor !== null) celebrate(this.root, 'house', 'A successor is named');
      else if (name === 'heir-tell' && this.top()?.kind === 'told' && (this.top() as Layer & { kind: 'told' }).home.newTitle) celebrate(this.root, 'star', 'A new title');
      else if (name === 'pact') celebrate(this.root, 'boat', 'Allies');
      else if (name === 'proclaim') celebrate(this.root, 'palay', 'Harvest decree');
      else if (name === 'ani') celebrate(this.root, action.split(':')[1] === 'banner' ? 'palay' : 'chest', action.split(':')[1] === 'banner' ? 'Harvest banner' : 'Reward');
      else if (name === 'login-gift' || name === 'chest' || name === 'claim-all' || name === 'weekly' || name === 'ruler-gifts') celebrate(this.root, 'chest', 'Reward');
      else if (FAMILY_ACTS.includes(name)) this.closer(before);
      else if (name === 'aral' || name === 'skill') play('rise');
      else if (name === 'upgrade' || name === 'ship' || name === 'train') play('build');
      else if (name === 'sweep') play('gong');
      else if (gained.length === 0) play('coins');
    } else play(this.layers.length > depth ? 'open' : this.layers.length < depth ? 'close' : 'tap');
  }

  private act(action: string, el: HTMLElement): void {
    const [name = '', a = '', b = '', c = 'small'] = action.split(':');
    this.toast = null;
    switch (name) {
      case 'tab': this.home(a as Tab); this.root.querySelector('main')?.scrollTo(0, 0); break;
      case 'back': case 'close': this.back(); return;
      case 'building': this.open({ kind: 'building', id: a as GameBuildingId }); break;
      case 'resource': this.open({ kind: 'resource', id: a as ResourceId }); break;
      case 'person': this.open({ kind: 'person', id: a as PersonId }); break;
      case 'match': this.open({ kind: 'match', index: Number(a) }); void this.askMatches(null); break;
      case 'match-load': void this.askMatches(null); break;
      case 'match-offer': void this.askMatches(async (m) => { await this.game.save(); await m.offer(Number(a), b === '1'); }); break;
      case 'match-see': this.matches = { ...this.matches, problem: null }; this.open({ kind: 'suitor', index: Number(a), which: b ?? '' }); break;
      case 'match-ask': void this.askMatches((m) => m.propose(Number(a), b ?? ''), 'Their family has your question'); break;
      case 'match-answer': void this.askMatches((m) => m.answer(a, b === '1'), b === '1' ? '' : 'You have told them'); break;
      case 'wedding': this.open({ kind: 'wedding', index: Number(a), gift: null }); break;
      case 'heir': if (this.top()?.kind === 'wedding') this.layers = []; if (this.top()?.kind === 'told') this.layers = this.layers.filter((l) => l.kind !== 'told' && l.kind !== 'heir'); this.open({ kind: 'heir', index: Number(a) }); break;
      case 'journeys': this.open({ kind: 'journeys', index: Number(a) }); break;
      case 'heir-go': if (this.did(this.game.sendHeir(Number(a), b as JourneyId), `${this.view().heirs[Number(a)]?.name ?? ''} sets out`)) this.layers.pop(); break;
      case 'heir-home': this.open({ kind: 'homecoming', index: Number(a) }); break;
      case 'heir-tell': {
        const r = this.game.welcomeHeir(Number(a), Number(b));
        if (this.did(r) && r.ok) { this.layers.pop(); this.open({ kind: 'told', index: Number(a), home: r.home }); }
        break;
      }
      case 'successor': this.did(this.game.nameSuccessor(a === '' ? null : Number(a)), a === '' ? 'The succession is open again' : `${this.view().heirs[Number(a)]?.name ?? ''} will follow you one day`); break;
      case 'border': preloadBattle(); this.open({ kind: 'border', index: Number(a) }); this.army = suggestedArmy(this.view().army.byRank, this.cap()); break;
      case 'border-go': {
        const l = this.top();
        if (l?.kind !== 'border') break;
        const r = this.game.fightBorder(l.index, this.view().border.next, this.army, this.formation);
        if (this.did(r) && r.ok) { this.duel = null; this.play(r.report); }
        break;
      }
      case 'name': this.did(this.game.nameHeir(Number(a), b), `Welcome, ${b}`); break;
      case 'tutor': this.did(this.game.setTutor(Number(a), b === '' ? null : b as HeroId), b === '' ? 'Lessons have ended' : 'Lessons begin today'); break;
      case 'role': this.did(this.game.setRole(Number(a), b === '' ? null : b as HeirRole)); break;
      case 'look': { const c = this.root.querySelector('.city'); c?.scrollBy({ left: Number(a) * c.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
      case 'posts': this.open({ kind: 'posts' }); break;
      case 'post': this.open({ kind: 'post', id: a as GameBuildingId }); break;
      case 'appoint': if (this.did(this.game.appoint(a as GameBuildingId, b as HeroId), `${HERO[b as HeroId]} now looks after ${BLD[a as GameBuildingId][0]}`)) this.layers.pop(); break;
      case 'recall': if (this.did(this.game.recall(a as GameBuildingId), 'The post is empty again')) this.layers.pop(); break;
      case 'aral': {
        const r = this.game.useAral(a as HeroId, Number(b), c as AralSize);
        this.did(r, r.ok ? `${HERO[a as HeroId]} is now level ${r.level}` : undefined);
        break;
      }
      case 'star': { const r = this.game.promote(a as HeroId); this.did(r, r.ok ? `${HERO[a as HeroId]} now has ${r.star} stars` : undefined); break; }
      case 'skill': { const r = this.game.upgradeSkill(a as HeroId, b as SkillSlot); this.did(r, r.ok ? `The skill is now level ${r.level}` : undefined); break; }
      case 'neighbors': this.open({ kind: 'neighbors' }); break;
      case 'folk': {
        const folk = a as FactionId;
        const worth = (h: HeroId): number => envoyChoice(this.game.rules, this.game.document, folk, h).worth;
        this.open({ kind: 'folk', folk, parts: 1, hero: this.freeHero(worth) });
        break;
      }
      case 'envoy-pick': case 'gift-size': {
        const l = this.top();
        if (l?.kind !== 'folk') break;
        const most = kingdomView(this.game.rules, this.game.document).neighbors.list.find((f) => f.id === l.folk)?.gifts.length ?? 1;
        this.layers[this.layers.length - 1] = name === 'envoy-pick' ? { ...l, hero: a as HeroId } : { ...l, parts: Math.max(1, Math.min(most, l.parts + Number(a))) };
        break;
      }
      case 'envoy': this.did(this.game.sendEnvoy(a as FactionId, b as HeroId), `${HERO[b as HeroId]} is on the way`); break;
      case 'envoy-home': { const r = this.game.welcomeEnvoy(a as FactionId); this.did(r, r.ok ? `${HERO[r.hero]} brings +${r.gain} Ugnayan` : undefined); break; }
      case 'help': case 'decline': {
        const f = a as FactionId;
        const asked = kingdomView(this.game.rules, this.game.document).neighbors.list.find((x) => x.id === f)?.request;
        const r = this.game.answerRequest(f, name === 'help');
        this.did(r, r.ok && asked ? name === 'help' ? `${REQUEST[asked.id][1]} +${r.change} Ugnayan` : `They will manage without you. −${-r.change} Ugnayan` : undefined);
        break;
      }
      case 'trial': this.did(this.game.passTrial(a as FactionId, b as TrialId), 'You have passed the trial'); break;
      case 'pact': this.did(this.game.signPact(a as FactionId), PACT[a as FactionId]); break;
      case 'guest': { const r = this.game.inviteGuest(a as FactionId); this.did(r, r.ok ? `${HERO[r.hero]} joins your court` : undefined); break; }
      case 'ally': this.ally = a === '' ? null : a as FactionId; break;
      case 'gift': {
        const r = this.game.sendGift(a as FactionId, Number(b));
        this.did(r, r.ok ? `They are pleased: +${r.gain} Ugnayan` : undefined);
        const l = this.top();
        if (r.ok && l?.kind === 'folk') this.layers[this.layers.length - 1] = { ...l, parts: 1 };
        break;
      }
      case 'festival': { const r = this.game.holdFestival(a as FactionId); this.did(r, r.ok ? `A feast to remember: +${r.gain} Ugnayan` : undefined); break; }
      case 'trade': this.open({ kind: 'trade', folk: a === '' ? 'ilaya' : a as FactionId, give: 'palay', take: a === 'hagdanan' || a === 'dagatPulo' ? 'kahoy' : a === 'kasultanan' ? 'bakal' : 'ginto', share: 0.5 }); break;
      case 'trade-with': case 'trade-give': case 'trade-take': case 'trade-share': {
        const l = this.top();
        if (l?.kind !== 'trade') break;
        // Giving what you asked to receive swaps the two.
        this.layers[this.layers.length - 1] = name === 'trade-with' ? { ...l, folk: a as FactionId } : name === 'trade-share' ? { ...l, share: Number(a) }
          : name === 'trade-take' ? { ...l, take: a as TradeGood } : { ...l, give: a as TradeGood, take: a === l.take ? l.give : l.take };
        break;
      }
      case 'trade-now': {
        const l = this.top();
        if (l?.kind !== 'trade') break;
        const { amount } = tradeQuote(this.game.rules, this.game.document, l.folk, l.give, l.take, l.share);
        const r = this.game.trade({ with: l.folk, give: l.give, take: l.take, amount });
        this.did(r, r.ok ? `You received ${num(r.received)} ${RES[l.take][0]}` : undefined);
        break;
      }
      case 'sound': setSound(!soundOn()); break;
      case 'steward': case 'bag': this.open({ kind: name }); break;
      case 'sea': this.open({ kind: 'sea' }); break;
      case 'ship': this.did(this.game.buildShip(a as ShipKind), 'Your harbor begins to build'); break;
      case 'repair': this.did(this.game.repairShip(Number(a)), 'The ship is as good as new'); break;
      case 'sail': {
        const chance = (h: HeroId): number => sailQuote(this.game.rules, this.game.document, Number(a), 'coast', h).chance;
        this.open({ kind: 'sail', ship: Number(a), to: 'coast', captain: this.freeHero(chance) });
        break;
      }
      case 'sail-to': case 'captain': {
        const l = this.top();
        if (l?.kind === 'sail') this.layers[this.layers.length - 1] = name === 'captain' ? { ...l, captain: a as HeroId } : { ...l, to: a as DestinationId };
        break;
      }
      case 'set-sail': if (this.did(this.game.setSail(Number(a), b as DestinationId, c as HeroId), 'The ship is away')) this.layers.pop(); break;
      case 'land': {
        const r = this.game.welcomeShip(Number(a));
        if (this.did(r) && r.ok) this.open({ kind: 'landed', landing: r.landing });
        break;
      }
      case 'smithy': this.open({ kind: 'smithy' }); break;
      case 'place': this.open({ kind: 'place', hero: a as HeroId, slot: b as GearSlot }); break;
      case 'item': case 'discard': this.open({ kind: name, item: Number(a) }); break;
      case 'craft': {
        const r = this.game.craft(a as GearSlot, b as GearRarity);
        if (this.did(r, r.ok ? `${gearName(r.item)} is ready` : undefined) && r.ok) this.open({ kind: 'item', item: r.item.id });
        break;
      }
      case 'isles': this.open({ kind: 'isles' }); break;
      case 'isle':
        if (this.report) { this.report = null; this.tab = 'kingdom'; this.layers = [{ kind: 'isles' }]; }
        this.open({ kind: 'isle', id: a as IsleId, news: null }); break;
      case 'isle-step': {
        const r = this.game.exploreIsle(a as IsleId, Number(b));
        if (!this.did(r) || !r.ok) break;
        this.layers[this.layers.length - 1] = { kind: 'isle', id: a as IsleId, news: r.granted || r.place === 'path' ? { step: r, nth: Number(b) } : null };
        if (r.whole) celebrate(this.root, 'map', 'The whole island', 'On your map');
        else if (r.place === 'tale') this.open({ kind: 'isle-tale', id: a as IsleId, tile: Number(b) });
        else if (r.place === 'battle' || r.place === 'chief') this.meetOnIsle(a as IsleId, Number(b));
        break;
      }
      case 'isle-go': if (this.view().isles.list.find((i) => i.id === a)?.tiles[Number(b)]?.battle) this.meetOnIsle(a as IsleId, Number(b)); else this.open({ kind: 'isle-tale', id: a as IsleId, tile: Number(b) }); break;
      case 'isle-tale': {
        const tale = this.view().isles.list.find((i) => i.id === a)?.tiles[Number(b)]?.tale?.tale;
        const r = this.game.isleTale(a as IsleId, Number(b), Number(c));
        if (!this.did(r) || !r.ok || !tale) break;
        this.layers.pop();
        this.layers[this.layers.length - 1] = { kind: 'isle', id: a as IsleId, news: { tale: ISLE_TALE[tale].says[c === '0' ? 0 : 1][1], granted: r.granted, whole: r.whole } };
        this.syncHistory();
        if (r.whole) celebrate(this.root, 'map', 'The whole island', 'On your map');
        break;
      }
      case 'isle-guide': this.open({ kind: 'isle-guide' }); break;
      case 'isle-send': if (this.did(this.game.sendGuide(a as HeroId), `${HERO[a as HeroId]} goes ahead`)) { this.layers.pop(); this.syncHistory(); } break;
      case 'animals': this.open({ kind: 'animals' }); break;
      case 'animal': this.open({ kind: 'animal', id: a as CompanionId, said: null }); break;
      case 'animal-come': if (this.did(this.game.welcomeAnimal(a as CompanionId))) { celebrate(this.root, 'flower', ANIMAL[a as CompanionId].name, 'A new friend'); hearts(this.root); } break;
      case 'animal-care': {
        const id = a as CompanionId;
        const r = this.game.care(id, b === 'fed' ? 'fed' : 'played');
        if (!this.did(r) || !r.ok) break;
        const lines = b === 'fed' ? ANIMAL[id].ate : ANIMAL[id].played;
        this.layers[this.layers.length - 1] = { kind: 'animal', id, said: lines[this.game.document.sweep.dayIndex % lines.length] ?? null };
        hearts(this.root);
        if (r.rose) celebrate(this.root, 'flower', r.level === this.game.rules.companions.grown ? `${ANIMAL[id].name} is grown up` : `Level ${r.level}`, ANIMAL[id].name);
        break;
      }
      case 'animal-walk': this.did(this.game.walkBeside(a as CompanionId, b === '' ? null : b as HeroId), b === '' ? `${ANIMAL[a as CompanionId].name} stays home` : `${ANIMAL[a as CompanionId].name} walks beside ${HERO[b as HeroId]}`); break;
      case 'outfits': this.open({ kind: 'outfits', id: a as HeroId }); break;
      case 'outfit': {
        const first = this.game.document.outfits[a as HeroId] === undefined;
        if (!this.did(this.game.wearOutfit(a as HeroId, b === '1'))) break;
        this.layers.pop();
        if (first) celebrate(this.root, 'sash', OUTFIT[a as HeroId]?.name ?? '', 'A new outfit');
        break;
      }
      case 'weapon': this.open({ kind: 'person', id: a as HeroId, tab: 'gear' }); break;
      case 'forge': {
        const r = this.game.forge(a as HeroId);
        if (this.did(r) && r.ok) celebrate(this.root, 'gear', forged(a as HeroId), r.level === 1 ? 'The weapon is forged' : `Level ${r.level}`);
        break;
      }
      case 'improve': { const r = this.game.improve(Number(a)); this.did(r, r.ok ? `The item is now level ${r.level}` : undefined); break; }
      case 'wear': if (this.did(this.game.wear(Number(a), b === '' ? null : b as HeroId), b === '' ? 'Back in the store' : `${HERO[b as HeroId]} wears it now`) && this.top()?.kind === 'place' && b !== '') this.layers.pop(); break;
      case 'discard-now': if (this.did(this.game.discard(Number(a)), 'The item is gone')) this.layers = this.layers.filter((l) => l.kind !== 'item' && l.kind !== 'discard'); this.syncHistory(); break;
      case 'samahan': this.samahanTab = 'hall'; this.open({ kind: 'samahan' }); void this.askSamahan(null); break;
      case 'samahan-load': void this.askSamahan(null); break;
      case 'samahan-tab': this.samahanTab = a as SamahanTab; this.samahan = { ...this.samahan, problem: null }; this.root.querySelector('.sheet-body')?.scrollTo(0, 0); break;
      case 'samahan-new': this.samahan = { ...this.samahan, problem: null }; this.open({ kind: 'samahan-banner' }); break;
      case 'samahan-edit': { const m = this.samahan.view?.mine; if (m) { this.flag = { color: m.color, sign: m.sign, open: m.open }; this.open({ kind: 'samahan-banner' }); } break; }
      case 'samahan-color': this.flag = { ...this.flag, color: Number(a) }; break;
      case 'samahan-sign': this.flag = { ...this.flag, sign: Number(a) }; break;
      case 'samahan-open': this.flag = { ...this.flag, open: a === '1' }; break;
      case 'samahan-found': { const n = this.typedUnion(); const { color, sign, open } = this.flag; void this.askSamahan((m) => m.found(n, color, sign, open), 'Your banner flies'); break; }
      case 'samahan-save': { const { color, sign, open } = this.flag; void this.askSamahan((m) => m.set(color, sign, open), 'Your new banner flies'); break; }
      case 'samahan-join': void this.askSamahan((m) => m.join(a)); break;
      case 'samahan-leaving': this.samahan = { ...this.samahan, problem: null }; this.open({ kind: 'samahan-leaving' }); break;
      case 'samahan-leave': void this.askSamahan((m) => m.leave(), 'You have left the samahan'); break;
      case 'samahan-member': this.samahan = { ...this.samahan, problem: null }; this.open({ kind: 'samahan-member', tag: a }); break;
      case 'samahan-lead': void this.askSamahan((m) => m.lead(a as ChiefDeed, b ?? '')); break;
      case 'samahan-ask': void this.askSamahan((m) => m.askHelp(), 'Your samahan knows that you need a hand'); break;
      case 'samahan-help': void this.askSamahan((m) => m.giveHelp(), 'They thank you for your help'); break;
      case 'giant-take': {
        const r = this.samahan.view?.rewards.find((x) => x.week === Number(a));
        const got = r && this.game.takeGiant(r.week, r.level, r.tiers);
        if (got && this.did(got) && got.ok) celebrate(this.root, 'chest', 'The giant’s gifts', rewardText(got.granted));
        break;
      }
      case 'giant-prep': {
        const { army } = kingdomView(this.game.rules, this.game.document);
        this.army = suggestedArmy(army.byRank, army.cap);
        this.samahan = { ...this.samahan, problem: null };
        preloadBattle();
        this.open({ kind: 'giant-prep' });
        break;
      }
      case 'war-seek': void this.askSamahan((m) => m.seekWar(a === '1')); break;
      case 'war-side': this.warOurs = a === '1'; break;
      case 'war-take': {
        const r = this.samahan.war?.rewards.find((x) => x.war === Number(a));
        const got = r && this.game.takeWar(r.war, warOutcome(r.result), r.stars);
        if (got && this.did(got) && got.ok) celebrate(this.root, 'chest', 'Gifts of the war', rewardText(got.granted));
        break;
      }
      case 'war-prep': {
        const { army } = kingdomView(this.game.rules, this.game.document);
        this.army = suggestedArmy(army.byRank, army.cap);
        this.samahan = { ...this.samahan, problem: null };
        preloadBattle();
        this.open({ kind: 'war-prep', tag: a });
        break;
      }
      case 'war-go': void this.warGo(); return;
      case 'war-back': this.tab = 'kingdom'; this.layers = []; this.samahanTab = 'war'; this.warOurs = false; this.open({ kind: 'samahan' }); void this.askSamahan(null); break;
      case 'giant-go': void this.giantGo(); return;
      case 'giant-back': this.tab = 'kingdom'; this.layers = []; this.samahanTab = 'giant'; this.open({ kind: 'samahan' }); void this.askSamahan(null); break;
      case 'arena': this.openArena(); break;
      case 'arena-back': this.tab = 'campaign'; this.layers = []; this.openArena(); break;
      case 'arena-load': void this.askArena(); break;
      case 'arena-army': this.prepareArena(null); break;
      case 'arena-prep': { const r = this.arena.view?.offers.find((x) => x.tag === a); if (r) this.prepareArena(r); break; }
      case 'arena-go': void this.arenaGo(); return;
      case 'ranking': this.open({ kind: 'ranking', tower: a === 'tower' }); void this.askRanking(null); break;
      case 'ranking-tab': if (this.top()?.kind === 'ranking') this.layers[this.layers.length - 1] = { kind: 'ranking', tower: a === 'tower' }; break;
      case 'ranking-load': void this.askRanking(null); break;
      case 'ranking-name': this.ranking = { ...this.ranking, naming: true, problem: null }; break;
      case 'ranking-join': { const n = this.typedName(); void this.askRanking((r) => r.join(n)); break; }
      case 'ranking-leave': void this.askRanking((r) => r.leave()); break;
      case 'contest': this.open({ kind: 'contest', tab: 'goals' }); void this.askContest(); break;
      case 'contest-tab':
        if (this.top()?.kind === 'contest') this.layers[this.layers.length - 1] = { kind: 'contest', tab: a as ContestTab };
        if (a !== 'goals') void this.askContest();
        break;
      case 'contest-load': void this.askContest(); break;
      case 'contest-chest': { const r = this.game.openContestChest(Number(a)); if (this.did(r) && r.ok) celebrate(this.root, 'chest', 'Contest chest', rewardText(r.granted) || 'Your storage is full'); break; }
      case 'contest-prize': { const r = this.game.takeContestPrize(Number(a), Number(b)); if (this.did(r) && r.ok) celebrate(this.root, 'chest', `Place ${b}`, rewardText(r.granted) || 'Your storage is full'); break; }
      case 'missions': this.open({ kind: 'missions', tab: kingdomView(this.game.rules, this.game.document).missions.list.length === 0 ? 'login' : 'daily' }); break;
      case 'missions-tab': case 'feats': {
        const l: Layer = name === 'feats' ? { kind: 'missions', tab: 'feats', group: a as FeatGroup } : { kind: 'missions', tab: a as MissionTab };
        if (this.top()?.kind === 'missions') this.layers[this.layers.length - 1] = l; else this.open(l);
        break;
      }
      case 'shop': case 'shop-pick': {
        const l: Layer = { kind: 'shop', pick: name === 'shop' ? 'frameKabibe' : a as LookId };
        if (this.top()?.kind === 'store' && this.layers.at(-2)?.kind === 'shop') { this.back(); return; }
        if (this.top()?.kind !== 'shop') { this.open(l); break; }
        this.layers[this.layers.length - 1] = l;
        // The picture of what was chosen is at the top.
        this.root.querySelector('.try')?.scrollIntoView({ block: 'center' });
        break;
      }
      case 'store': this.open({ kind: 'store' }); break;
      case 'store-limit': this.did(this.game.setStoreLimit(Number(a)), 'Your limit is changed'); break;
      case 'pack': this.open({ kind: 'pack', pack: a as PackId, adult: false, busy: false }); break;
      case 'pack-adult': { const t = this.top(); if (t?.kind === 'pack' && !t.busy) this.layers[this.layers.length - 1] = { ...t, adult: !t.adult }; break; }
      case 'pack-pay': void this.payFor(); break;
      case 'shop-buy': if (this.did(this.game.buyLook(a as LookId), `${LOOK[a as LookId][0]} is yours`)) celebrate(this.root, 'star', LOOK[a as LookId][0], LOOK[a as LookId][1]); break;
      case 'shop-use': this.did(this.game.showLook(a as LookId, b === '1'), b === '1' ? 'Now in use' : 'Put away'); break;
      case 'feat': case 'feat-all': {
        const id = name === 'feat' ? a as FeatId : undefined;
        const r = this.game.claimFeats(id);
        if (!this.did(r) || !r.ok) break;
        if (id && this.top()?.kind === 'missions') this.layers[this.layers.length - 1] = { kind: 'missions', tab: 'feats', group: this.game.rules.feats.all[id].group };
        this.say(`You received ${[`${r.count * this.game.rules.feats.xp} XP`, rewardText(r.granted)].filter(Boolean).join(', ')}`);
        celebrate(this.root, 'cup', id ? FEAT[id][0] : `${r.count} achievements`, id ? FEAT[id][1] : 'Your people will tell of them');
        break;
      }
      case 'weekly': { const r = this.game.claimWeekly(a as WeeklyId); this.did(r, r.ok ? `You received ${rewardText(r.granted) || 'nothing. Your storage is full'}` : undefined); break; }
      case 'login-gift': { const r = this.game.claimLogin(); this.did(r, r.ok ? `You received ${rewardText(r.granted) || 'nothing. Your storage is full'}` : undefined); break; }
      case 'claim': this.did(this.game.claimMission(a as MissionId), '20 points'); break;
      case 'chest': { const r = this.game.claimChest(Number(a)); this.did(r, r.ok ? `You received ${rewardText(r.granted) || 'nothing. Your storage is full'}` : undefined); break; }
      case 'claim-all': { const r = this.game.claimAll(); this.did(r, r.ok ? `You received ${rewardText(r.granted) || 'mission points'}` : undefined); break; }
      case 'summons': if (this.top()?.kind === 'called') this.layers.pop(); if (this.top()?.kind !== 'summon') this.open({ kind: 'summon' }); break;
      case 'summon': {
        const r = this.game.summon(Number(a));
        if (this.did(r) && r.ok) {
          this.open({ kind: 'called', called: r.called });
          const rank = ['karaniwan', 'bihira', 'dakila', 'alamat'] as const;
          const all = kingdomView(this.game.rules, this.game.document).heroes;
          const of = (id: HeroId): number => rank.indexOf(all.find((h) => h.id === id)?.rarity ?? 'karaniwan');
          const best = [...r.called].sort((x, y) => of(y.id) - of(x.id))[0];
          if (best) { const g = rank[of(best.id)] ?? 'karaniwan'; reveal(this.root, g, HERO[best.id], RARITY[g][0]); }
        }
        break;
      }
      case 'choose-hero': this.did(this.game.chooseHero(a as HeroId), `${HERO[a as HeroId]} joins your court`); break;
      case 'lead': this.lead(a as HeroId); break;
      case 'line': this.open({ kind: 'line', place: a as TroopType | 'lead' }); break;
      case 'line-lead': this.lead(a as HeroId); if (this.top()?.kind === 'line') this.layers.pop(); break;
      case 'line-set': if (this.did(this.game.setSquad(a as TroopType, b === '' ? null : b as HeroId)) && this.top()?.kind === 'line') this.layers.pop(); break;
      case 'line-best': this.did(this.game.bestSquads(), 'Your heroes take their places'); break;
      case 'hero-tab': { const l = this.top(); if (l?.kind === 'person') this.layers[this.layers.length - 1] = { ...l, tab: a as HeroTab }; break; }
      case 'hero-turn': { const l = this.top(); if (l?.kind === 'person') this.layers[this.layers.length - 1] = { ...l, id: a as PersonId }; break; }
      case 'recall-commander': {
        const lead = kingdomView(this.game.rules, this.game.document).heroes.find((h) => h.leads);
        if (lead?.post) this.did(this.game.recall(lead.post), `${HERO[lead.id]} is ready to march`);
        else if (lead && lead.teaches !== null) this.did(this.game.setTutor(lead.teaches, null), `${HERO[lead.id]} is ready to march`);
        break;
      }
      case 'judge': if (this.top()?.kind === 'verdict') this.layers.pop(); this.choice = null; this.open({ kind: 'judge' }); break;
      case 'council': this.open({ kind: 'council' }); break;
      case 'council-hold': this.did(this.game.holdCouncil()); break;
      case 'decide': this.choice = null; this.open({ kind: 'decide', id: a as ChoiceId, verdict: null }); break;
      case 'decided': {
        const r = this.game.decide(a as ChoiceId, Number(b));
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        this.open({ kind: 'decide', id: a as ChoiceId, verdict: r.verdict });
        break;
      }
      case 'choose-verdict': this.choice = Number(a); break;
      case 'verdict': {
        const option = Number(b);
        const r = this.game.judge(a, option);
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        this.open({ kind: 'verdict', heard: { id: a as PetitionId, option, verdict: r.verdict } });
        break;
      }
      case 'talk': {
        const { scene } = kingdomView(this.game.rules, this.game.document).consorts[a as ConsortId];
        if (scene) { this.layers.pop(); this.open({ kind: 'talk', id: a as ConsortId, scene, path: [] }); }
        break;
      }
      case 'say': this.reply(Number(a)); break;
      case 'dates': this.open({ kind: 'dates', id: a as ConsortId }); break;
      case 'gifts': this.open({ kind: 'gifts', id: a as ConsortId }); break;
      case 'date': {
        const evening = kingdomView(this.game.rules, this.game.document).consorts[a as ConsortId].dates.places.find((p) => p.id === b)?.evening ?? 0;
        this.layers.pop();
        this.open({ kind: 'date', id: a as ConsortId, place: b as DateId, evening });
        break;
      }
      case 'answer': {
        const l = this.top();
        if (l?.kind !== 'date') break;
        const r = this.game.goOut(l.id, l.place, Number(a));
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        this.open({ kind: 'shared', shared: { id: l.id, title: PLACE[l.place][0], words: eveningWords(l.id, l.place, l.evening, Number(a)), spoken: true, bond: r.bond, feeling: LIKED[r.liked], place: l.place } });
        break;
      }
      case 'offer': {
        const id = a as ConsortId;
        const r = this.game.offerGift(id, b as GiftId);
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        this.open({ kind: 'shared', shared: { id, title: GIFT[b as GiftId][0], words: giftWords(id, r.taste), spoken: false, bond: r.bond, feeling: `${TASTE[r.taste]}.` } });
        break;
      }
      case 'secret': {
        const id = a as ConsortId;
        const [title, words] = secretWords(id, this.game.document.consorts[id].talks);
        const r = this.game.hearTalk(id);
        if (!this.did(r) || !r.ok) break;
        this.open({ kind: 'shared', shared: { id, title, words, spoken: true, bond: 0, feeling: `Her trust brings ${rewardText({ resources: r.gained, items: {} }) || 'you closer'}.` } });
        break;
      }
      case 'dress': this.did(this.game.dress(a as ConsortId, b === '1')); break;
      case 'people-out': if (this.top()?.kind === 'visited' || this.top()?.kind === 'met') this.layers.pop(); if (this.top()?.kind !== 'town') this.open({ kind: 'town' }); break;
      case 'mail': this.open({ kind: 'mail' }); void this.askArena(); break;
      case 'letter': this.open({ kind: 'letter', id: a as LetterId | 'daily' }); break;
      case 'letter-take': {
        const r = this.game.answer(a as LetterId | 'daily');
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        const got = rewardText(r.granted);
        this.say(got ? `You received ${got}` : 'You keep the letter');
        break;
      }
      case 'street': this.open({ kind: 'street', id: a as ConsortId }); break;
      case 'street-choice': {
        const id = a as ConsortId;
        const r = this.game.meetInTown(id, Number(b), Number(c));
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        this.open({ kind: 'met', was: { id, talk: Number(b), option: Number(c), trust: r.trust, comes: r.comes } });
        if (r.comes) celebrate(this.root, 'flower', `${CONSORT[id].name} comes to court`);
        break;
      }
      case 'support': this.open({ kind: 'support', id: a as ConsortId }); break;
      case 'stand': {
        const hero = b === 'none' ? null : b as HeroId;
        const r = this.game.standBehind(a as ConsortId, hero);
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        this.say(hero ? `${CONSORT[a as ConsortId].name} stands behind ${HERO[hero]}` : `${CONSORT[a as ConsortId].name} stands behind nobody for now`);
        break;
      }
      case 'room': {
        const id = a as ConsortId;
        const r = this.game.makeRoom(id);
        if (!this.did(r) || !r.ok) break;
        const [name, about] = AT_COURT[id].room;
        this.open({ kind: 'shared', shared: { id, title: name, words: about, spoken: false, bond: 0, feeling: `${CONSORT[id].name} has a room of her own.` } });
        celebrate(this.root, 'house', name);
        break;
      }
      case 'title': {
        const id = a as ConsortId;
        const r = this.game.giveTitle(id);
        if (!this.did(r) || !r.ok) break;
        const [name, english, words] = AT_COURT[id].title;
        this.open({ kind: 'shared', shared: { id, title: 'Her title', words, spoken: false, bond: 0, feeling: `${name}: ${english}.` } });
        celebrate(this.root, 'sash', name, english);
        break;
      }
      case 'visit': this.open({ kind: 'visit', id: a as TownId }); break;
      case 'visit-choice': {
        const r = this.game.visit(a as TownId, Number(b), Number(c));
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        this.open({ kind: 'visited', was: { id: a as TownId, story: Number(b), option: Number(c), granted: r.granted, friend: r.friend } });
        if (r.friend) celebrate(this.root, 'flower', `${TOWNSFOLK[a as TownId].name} is your friend`);
        break;
      }
      case 'moment': this.open({ kind: 'moment' }); break;
      case 'moment-choice': {
        const m = kingdomView(this.game.rules, this.game.document).moment;
        const t = MOMENT[a];
        const r = this.game.shareMoment(a, Number(b));
        if (!this.did(r) || !r.ok || !m || !t) break;
        this.layers.pop();
        this.open({ kind: 'shared', shared: { id: m.her, title: t.title, words: momentWords(m, t.options[Number(b)]?.[1] ?? ''), spoken: false, bond: r.bond, feeling: 'A small thing, and it stays with you.' } });
        break;
      }
      case 'meal': {
        const id = a as ConsortId;
        const words = mealWords(id, this.game.document.consorts[id].meals);
        const r = this.game.shareMeal(id);
        if (!this.did(r) || !r.ok) break;
        this.layers.pop();
        this.open({ kind: 'farewell', said: { id, words, spoken: false, trust: r.trust, parting: 'meal' } });
        break;
      }
      case 'people': case 'ruler': this.open({ kind: name }); break;
      case 'ruler-gifts': { const r = this.game.takeRulerGifts(); this.did(r, r.ok ? `You received ${rewardText(r.granted)}` : undefined); break; }
      case 'army': this.layers = this.layers.filter((l) => SCREENS.includes(l.kind) && l.kind !== 'army' && l.kind !== 'results'); this.open({ kind: 'army' }); break;
      case 'upgrade': if (this.did(this.game.upgrade(a as GameBuildingId), 'Work has begun')) {
        this.back();
        if (!this.game.document.builder) this.say('Sanayan is ready, and the founders’ 150 Bakal is yours');
      } break;
      case 'ask': this.stopping = (b as GameBuildingId | undefined) ?? null; this.open({ kind: 'ask', what: a as Ask }); break;
      case 'cancel': this.layers = this.layers.filter((l) => l.kind !== 'ask' && l.kind !== 'building'); this.did(this.game.cancelUpgrade(this.stopping ?? undefined), 'Work stopped'); this.syncHistory(); break;
      case 'pick': this.pick = a as TroopType; this.count = 0; this.from = 0; break;
      case 'rank': this.rank = Number(a) as TroopRank; this.count = 0; this.from = 0; break;
      case 'from': this.from = Number(a) as 0 | TroopRank; this.count = 0; break;
      case 'count': this.count = this.step(this.count, a, this.quote().max); break;
      case 'muster': this.did(this.game.train('firstMuster'), '80 troops have joined you'); break;
      case 'train': if (this.did(this.game.train({ bantay: 0, talim: 0, mamamana: 0, sagwan: 0, [this.pick]: this.count }, this.rank, this.from), 'Training has begun')) { this.count = 0; this.from = 0; } break;
      case 'locked': {
        const needs = kingdomView(this.game.rules, this.game.document).stages[Number(a) - 1]?.needsKL;
        this.say(needs ? `Raise Bahay-Hari to level ${needs} to open this chapter` : 'Win the stage before this one first.');
      } break;
      case 'chapter': this.chapter = Number(a); break;
      case 'prep': this.prepare(Number(a)); break;
      case 'hard': this.hard = !this.hard; this.chapter = this.hard ? this.hardChapter() : null; this.root.querySelector('main')?.scrollTo(0, 0); break;
      case 'hard-locked': this.say(this.view().stages.filter((s) => s.chapter === this.view().stages[Number(a) - 1]?.chapter).every((s) => s.stars > 0) ? 'Win the hard stage before this one first.' : 'Finish this chapter in the story first.'); break;
      case 'tower': case 'rematches': this.report = null; this.tab = 'campaign'; this.layers = []; this.open({ kind: name }); break;
      case 'challenge': this.prepareTrial(a as ChallengeMode, Number(b)); break;
      case 'challenge-go': this.fightTrial(); break;
      case 'habagat': this.open({ kind: 'habagat' }); break;
      case 'habagat-chest': {
        const r = this.game.openHabagat(Number(a));
        if (this.did(r) && r.ok) celebrate(this.root, 'chest', r.gift.flag ? 'A flag for your ships' : 'Habagat Voyage', inChest({ reward: { resources: r.gift.granted.resources, items: r.gift.granted.items }, fragments: r.gift.fragments, flag: r.gift.flag ? 'flagHabagat' : null }) || 'Your storage is full');
        break;
      }
      case 'tradition': this.open({ kind: 'tradition', pick: null }); break;
      case 'tradition-pick': if (this.top()?.kind === 'tradition') this.layers[this.layers.length - 1] = { kind: 'tradition', pick: a as FactionId }; break;
      case 'tradition-take': if (this.did(this.game.chooseTradition(a as FactionId))) celebrate(this.root, 'court', TRADITION[a as FactionId][0], 'Your kingdom’s tradition'); break;
      case 'pista': this.open({ kind: 'festival' }); break;
      case 'proclaim': this.did(this.game.proclaim(), 'The harvest decree is proclaimed'); break;
      case 'ani': this.did(this.game.buyWithMarks(a as AniGoodId), a === 'banner' ? 'The harvest banner hangs in your throne room' : 'Taken from the festival market'); break;
      case 'banner': this.did(this.game.hangBanner(a === '1')); break;
      case 'send': this.send(a as TroopType, b); break;
      case 'form': this.formation = a as FormationId; break;
      case 'fight': this.fight(); break;
      case 'sweep': {
        const l = this.top();
        if (l?.kind !== 'prep') break;
        const r = this.game.sweep(l.stage, this.army, this.formation, this.ally);
        if (!this.did(r) || !r.ok) break;
        this.report = r.report;
        this.duel = null;
        this.layers = [];
        this.finishBattle();
        return;
      }
      case 'speed': this.speed = Number(a); this.schedule(); break;
      case 'onward': window.clearTimeout(this.timer); this.frame++; this.render(); this.strike(); this.schedule(); return;
      case 'skip': this.layers.pop(); this.finishBattle(); return;
      case 'report': this.open({ kind: 'report' }); break;
      case 'save': void this.game.save().then(async () => {
        const here = this.game.saveStatus.state === 'saved';
        const sent = !here || !this.online || await this.online.send();
        this.say(!here ? 'Saving failed. Free some storage and try again.' : sent ? 'Game saved' : 'Saved on this device. The server gets it when your internet is back.');
        this.render();
      }); break;
      case 'export': void this.exportCopy(); break;
      case 'choose': this.root.querySelector<HTMLInputElement>('#file')?.click(); break;
      case 'import': void this.importCopy(el); break;
      case 'signout': case 'signout-now':
        void this.online?.signOut(name === 'signout-now').then((ok) => { if (ok) return; if (this.top()?.kind === 'ask') this.layers.pop(); this.open({ kind: 'ask', what: 'unsent' }); this.render(); });
        this.say('Signing out…');
        break;
      case 'delete':
        el.setAttribute('disabled', '');
        void this.online?.deleteAccount().catch(() => { this.say('Your account was not deleted. Check your internet, then try again.'); this.render(); });
        return;
      case 'reset': void this.game.newGame().then(() => { this.home('court'); this.say('A new kingdom begins'); this.render(); }); break;
    }
    this.render();
  }

  /** The meeting is saved as one step when it ends; leaving early changes nothing. */
  private reply(choice: number): void {
    const l = this.top();
    if (l?.kind !== 'talk') return;
    const path = [...l.path, choice];
    this.layers.pop();
    if (exchangeAt(l.scene, path) !== null) { this.open({ ...l, path }); return; }
    const r = this.game.meet(l.id, l.scene.id, path);
    if (!this.did(r) || !r.ok) { this.syncHistory(); return; }
    this.open({ kind: 'farewell', said: { id: l.id, words: closingWords(l.id, l.scene, path, r.parting), spoken: true, trust: r.trust, parting: r.parting } });
  }
  private quote() { return trainQuote(this.game.rules, this.game.document, this.pick, this.count, this.rank, this.from); }
  private step(value: number, by: string, max: number): number { return by === 'max' ? Math.max(0, max) : Math.min(Math.max(0, max), Math.max(0, value + Number(by))); }
  private prep(stage: number) {
    return prepView(this.game.rules, this.game.document, { stage, troops: this.army, formation: this.formation, ally: this.ally });
  }
  /** Who sends troops to the next battle. */
  private ally: FactionId | null = null;
  private prepare(stage: number): void {
    const v = kingdomView(this.game.rules, this.game.document);
    this.army = suggestedArmy(v.army.byRank, v.army.cap);
    const allies = v.neighbors.list.filter((f) => f.allied);
    if (!allies.some((f) => f.id === this.ally)) this.ally = allies[0]?.id ?? null;
    this.tab = 'campaign';
    this.layers = [];
    preloadBattle();
    this.hard = false;
    this.chapter = v.stages[stage - 1]?.chapter ?? null;
    this.open({ kind: 'prep', stage });
  }
  private hard = false;
  private view(): KingdomView { return kingdomView(this.game.rules, this.game.document); }
  private hardChapter(): number {
    const { hard } = kingdomView(this.game.rules, this.game.document).challenges;
    return (hard.find((s) => s.stars === 0) ?? hard[0]!).chapter;
  }
  private trial(l: Layer & { kind: 'trial' }) {
    return challengeView(this.game.rules, this.game.document, { mode: l.mode, stage: l.n, troops: this.army, formation: this.formation, ally: this.ally });
  }
  private meetOnIsle(id: IsleId, tile: number): void {
    const n = this.view().isles.list.find((i) => i.id === id)?.tiles[tile]?.battle;
    if (n) this.prepareTrial('isle', n);
  }
  private prepareTrial(mode: ChallengeMode, n: number): void {
    const l: Layer = { kind: 'trial', mode, n };
    const v = this.view();
    const p = this.trial(l);
    const allies = v.neighbors.list.filter((f) => f.allied);
    this.ally = p.condition === 'alone' ? null : allies.some((f) => f.id === this.ally) ? this.ally : allies[0]?.id ?? null;
    this.tab = 'campaign';
    this.layers = [];
    preloadBattle();
    this.hard = mode === 'hard';
    this.chapter = this.hard ? v.stages[n - 1]?.chapter ?? null : null;
    this.open(l);
    this.army = suggestedArmy(v.army.byRank, this.cap());
  }
  private fightTrial(): void {
    const l = this.top();
    if (l?.kind !== 'trial') return;
    const r = this.game.challenge(l.mode, l.n, this.army, this.formation, this.ally);
    if (!this.did(r) || !r.ok) return;
    this.duel = null;
    this.play(r.report);
  }
  /** How many troops the battle being prepared allows. */
  private cap(): number {
    const l = this.top();
    return l?.kind === 'border' ? this.view().heirs[l.index]?.cap ?? 0 : l?.kind === 'trial' ? this.trial(l).cap : this.view().army.cap;
  }
  private lead(id: HeroId): void {
    const before = { ...kingdomView(this.game.rules, this.game.document).army, cap: this.cap() };
    const untouched = TROOP_TYPES.every((t) => this.army[t] === suggestedArmy(before.byRank, before.cap)[t]);
    if (!this.did(this.game.setLeader(id), `${HERO[id]} now leads your army`)) return;
    const { byRank } = kingdomView(this.game.rules, this.game.document).army;
    const cap = this.cap();
    // Another leader can command a different number of troops.
    if (untouched || troopTotal(this.army) > cap) this.army = suggestedArmy(byRank, cap);
  }
  private send(t: TroopType, by: string): void {
    const v = kingdomView(this.game.rules, this.game.document);
    const room = this.army[t] + this.cap() - troopTotal(this.army);
    this.army = { ...this.army, [t]: this.step(this.army[t], by, Math.min(v.army.available[t], room)) };
  }
  private fight(): void {
    const l = this.top();
    if (l?.kind !== 'prep') return;
    const r = this.game.fight(l.stage, this.army, this.formation, this.ally);
    if (!this.did(r) || !r.ok) return;
    this.duel = null;
    this.play(r.report);
  }
  private play(r: BattleReport): void {
    this.report = r;
    this.frames = battleFrames(r);
    this.frame = 0;
    this.layers = [];
    this.open({ kind: 'battle' });
    this.schedule();
    requestAnimationFrame(() => this.strike());
  }
  private schedule(): void {
    window.clearTimeout(this.timer);
    const f = this.frames[this.frame];
    if (!f || this.top()?.kind !== 'battle') return;
    this.timer = window.setTimeout(() => {
      if (this.frame < this.frames.length - 1) { this.frame++; this.render(); this.strike(); this.schedule(); }
      else { this.layers.pop(); this.finishBattle(); }
    }, f.ms / this.speed);
  }
  /** Shows the weight of the step now on screen. */
  private strike(): void {
    const f = this.frames[this.frame];
    if (f?.meet) sound('rival');
    if (f?.cast) cast(this.root.querySelector('.field'), f.cast, f.by, this.speed);
    if (f?.burned) for (const by of ['player', 'enemy'] as const) cast(this.root.querySelector('.field'), 'sugod', by, this.speed);
    const kind = !f || f.meet ? null : f.round === 0 && !f.winner ? 'march' as const : f.winner ? 'end' as const : f.skill ? 'skill' as const : f.hit ? 'strike' as const : null;
    if (f && kind) clash(this.root.querySelector('.field'), kind, f.hit === 'player' || (f.skill && f.by === 'enemy') ? 'enemy' : 'player', this.speed);
  }
  private finishBattle(): void {
    endClash();
    window.clearTimeout(this.timer);
    play(this.report?.giant || this.report?.result.winner === 'player' ? 'win' : 'lose');
    this.open({ kind: 'results' });
    this.render();
    this.root.querySelector('main')?.scrollTo(0, 0);
  }

  private async exportCopy(): Promise<void> {
    const url = URL.createObjectURL(new Blob([await this.game.exportSave()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hari-ng-kapuluan-save.json';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    this.say('Copy exported');
    this.render();
  }
  private async importCopy(el: HTMLElement): Promise<void> {
    const file = this.root.querySelector<HTMLInputElement>('#file')?.files?.[0];
    if (!file) return;
    el.setAttribute('disabled', '');
    try {
      await this.game.importSave(await file.text());
      this.tab = 'court';
      this.chapter = null;
      this.layers = [];
      this.say('Your copy is loaded');
      this.welcome();
      this.syncHistory(); // only now: leaving the entry first would close the welcome message
    } catch {
      this.say('That file is damaged or is not a save from this game. Nothing was changed.');
    }
    this.render();
  }

  private askSheet(what: Ask): [string, string] {
    switch (what) {
      case 'cancel': {
        const v = kingdomView(this.game.rules, this.game.document);
        const hari = v.buildings.find((b) => b.id === 'bahayHari');
        const bakal = v.resources.find((r) => r.id === 'bakal')?.amount ?? 0;
        // Before the Minahan, the lost 20% of Bakal may be impossible to earn back.
        const stuck = this.stopping === 'bahayHari' && hari?.secondsLeft !== null && hari?.level === 1 && bakal + 24 < 30;
        return ['Stop work?', `<p>You get back 80% of what you paid. The rest is lost.</p>${stuck ? note('warn', 'You would be left with less than the 30 Bakal that Bahay-Hari level 2 needs, and no way to earn more. Your kingdom could not grow any further.') : ''}
          ${button('Keep building', 'close', { kind: 'primary', wide: true })}${button('Stop work', 'cancel', { kind: 'danger', wide: true })}`];
      }
      case 'import': {
        const name = this.root.querySelector<HTMLInputElement>('#file')?.files?.[0]?.name;
        return ['Load a copy', `<p>Choose a file you exported before. It replaces your current kingdom.</p><input type="file" id="file" accept=".json,application/json" class="sr" tabindex="-1" aria-label="Save file">
          ${button(name ? 'Choose a different file' : 'Choose file', 'choose', { wide: true })}${name ? note('info', 'A file is ready to load.') : ''}${button('Replace my kingdom', 'import', { kind: 'danger', wide: true, off: !name })}`];
      }
      case 'reset': {
        const typed = this.root.querySelector<HTMLInputElement>('#confirm')?.value === 'RESET';
        return ['Reset game?', `<p>This ends your current kingdom. Export a copy first if you may want it back.</p><label for="confirm">Type RESET to continue</label><input id="confirm" autocomplete="off" autocapitalize="characters" spellcheck="false">
          ${button('Continue', 'ask:reset2', { kind: 'danger', wide: true, off: !typed })}`];
      }
      case 'signout': return ['Sign out?', `<p>Your kingdom stays in your account. Sign in again on any device to continue.</p>${button('Sign out', 'signout', { kind: 'primary', wide: true })}${button('Stay', 'close', { wide: true })}`];
      case 'unsent': return ['Not everything is sent', `<p>There is no connection, so your latest progress is only on this device. If you sign out now, it is sent the next time you sign in here, unless you play on another device first.</p>${button('Stay signed in', 'close', { kind: 'primary', wide: true })}${button('Sign out anyway', 'signout-now', { kind: 'danger', wide: true })}`];
      case 'delete': {
        const typed = this.root.querySelector<HTMLInputElement>('#confirm')?.value === 'DELETE';
        return ['Delete account?', `<p>This deletes ${plain(this.online?.email ?? '')} and its kingdom from the server for good. Nobody can bring them back.</p><label for="confirm">Type DELETE to continue</label><input id="confirm" autocomplete="off" autocapitalize="characters" spellcheck="false">
          ${button('Delete my account', 'delete', { kind: 'danger', wide: true, off: !typed })}`];
      }
      case 'reset2': return ['Are you sure?', `<p>Your buildings, troops and campaign progress will be gone.</p>${button('Keep my kingdom', 'close', { kind: 'primary', wide: true })}${button('Start over', 'reset', { kind: 'danger', wide: true })}`];
    }
  }

  private city: HTMLElement | null = null;
  private cityAt = 0.5;
  private openArena(): void { this.open({ kind: 'arena' }); void this.askArena(); }
  private prepareArena(rival: ArenaRival | null): void {
    const { army } = kingdomView(this.game.rules, this.game.document);
    this.army = suggestedArmy(army.byRank, army.cap);
    this.arena = { ...this.arena, problem: null };
    preloadBattle();
    this.open({ kind: 'arena-prep', rival });
  }
  private async askArena(problem: OnlineProblem | null = null): Promise<void> {
    if (!this.online || this.arena.busy) return;
    this.arena = { ...this.arena, busy: true, problem };
    this.render();
    try { this.arena = { view: await this.online.arena.view(), busy: false, problem }; } catch (e) {
      this.arena = { ...this.arena, busy: false, problem: e instanceof OnlineError ? e.problem : 'refused' };
    }
    this.render();
  }
  /** Sends the chosen army to defend, or into a battle that the server fights. */
  private async arenaGo(): Promise<void> {
    const l = this.top();
    if (l?.kind !== 'arena-prep' || !this.online || this.arena.busy) return;
    const order = { troops: this.army, formation: this.formation };
    this.arena = { ...this.arena, busy: true, problem: null };
    this.render();
    try {
      await this.game.save();
      const r = l.rival ? await this.online.arena.fight(l.rival.tag, order) : await this.online.arena.defend(order);
      this.arena = { ...this.arena, busy: false };
      if (!r) {
        this.say('Your defenders are ready');
        if (this.samahan.view?.mine) void this.askSamahan(null, '', true);
        if (this.top() === l) this.back();
        void this.askArena();
        return;
      }
      this.duel = r;
      this.play(r.report);
      this.render();
    } catch (e) {
      const problem = e instanceof OnlineError ? e.problem : 'refused';
      this.arena = { ...this.arena, busy: false, problem };
      if (problem === 'gone' || problem === 'no_fights') { if (this.top() === l) this.back(); void this.askArena(problem); return; }
      this.render();
    }
  }
  /** Does something about a match, if anything, then asks what is new, and holds every wedding the server knows of. */
  private async askMatches(todo: ((m: OnlinePlay['marriages']) => Promise<void>) | null, done = ''): Promise<void> {
    if (!this.online || this.matches.busy) return;
    this.matches = { ...this.matches, busy: true, problem: null };
    this.matchesAt = performance.now();
    this.render();
    let problem: OnlineProblem | null = null;
    const say = (e: unknown): OnlineProblem => (e instanceof OnlineError ? e.problem : 'refused');
    try { await todo?.(this.online.marriages); } catch (e) { problem = say(e); }
    try { this.matches = { view: await this.online.marriages.view(), busy: false, problem }; } catch (e) { this.matches = { ...this.matches, busy: false, problem: problem ?? say(e) }; }
    if (this.stopped) return;
    if (todo && !problem && this.top()?.kind === 'suitor') { this.layers.pop(); if (done) this.say(done); }
    for (const { card, married } of this.matches.view?.heirs ?? []) {
      if (!married) continue;
      const r = this.game.wed(card.key, { name: married.card.name, heir: married.card.heir, best: married.card.best, atUtcMs: Math.floor(married.at) });
      if (!r.ok) continue; // written down before
      if (this.top() && !['match', 'suitor', 'heir'].includes(this.top()!.kind)) { this.say(`${card.name} and ${married.card.name} are married`); continue; }
      this.layers = [];
      this.open({ kind: 'wedding', index: r.heir, gift: rewardText({ resources: r.gained, items: {} }) });
      celebrate(this.root, 'flower', `${card.name} and ${married.card.name}`, 'Two kingdoms, one family');
    }
    this.render();
  }
  private typedUnion(): string { return this.root.querySelector<HTMLInputElement>('#union')?.value ?? ''; }
  /** Does something in the samahan, if anything, then asks for the newest state. `quiet`: the player did not ask for it. */
  private async askSamahan(todo: ((m: OnlinePlay['samahan']) => Promise<void>) | null, done = '', quiet = false): Promise<void> {
    if (!this.online || this.samahan.busy) return;
    this.samahan = quiet ? { ...this.samahan, busy: true } : { ...this.samahan, busy: true, problem: null };
    this.samahanAt = performance.now();
    if (!quiet) this.render();
    let problem: OnlineProblem | null = quiet ? this.samahan.problem : null;
    const say = (e: unknown): OnlineProblem => (e instanceof OnlineError ? e.problem : 'refused');
    try { await todo?.(this.online.samahan); } catch (e) { problem = say(e); }
    // A server without wars yet must not hide the rest.
    const war = this.online.samahan.war().catch(() => null);
    try { const view = await this.online.samahan.view(); this.samahan = { view, war: await war, busy: false, problem }; } catch (e) { this.samahan = { ...this.samahan, busy: false, problem: problem ?? (quiet ? null : say(e)) }; }
    if (this.stopped) return;
    if (todo && !problem) {
      const k = this.top()?.kind;
      if (k === 'samahan-banner' || k === 'samahan-leaving' || k === 'samahan-member') this.layers.pop();
      if (done) this.say(done);
    }
    const mine = this.samahan.view?.mine?.builds.find((x) => x.me);
    if (mine) {
      const r = this.game.helpBuild(mine.key, mine.helps);
      if (r.ok && r.savedMs > 0) this.say(`Your samahan helped: ${span(r.savedMs)} less to build`);
    }
    this.render();
  }
  /** News from the samahan: more often while others can help the player's builders. */
  private watchSamahan(): void {
    if (!this.online || this.samahan.busy || this.top()?.kind === 'battle') return;
    const every = this.top()?.kind === 'samahan' ? 30_000 : this.samahan.view?.mine && this.game.document.builder ? 90_000 : 600_000;
    if (this.samahanAt === 0 || performance.now() - this.samahanAt > every) void this.askSamahan(null, '', true);
  }
  /** Sends the chosen army against the giant, in a battle that the server fights. */
  private async giantGo(): Promise<void> {
    const l = this.top();
    if (l?.kind !== 'giant-prep' || !this.online || this.samahan.busy) return;
    this.samahan = { ...this.samahan, busy: true, problem: null };
    this.render();
    try {
      await this.game.save();
      const report = await this.online.samahan.strike({ troops: this.army, formation: this.formation });
      this.samahan = { ...this.samahan, busy: false };
      this.duel = null;
      this.play(report);
      this.render();
    } catch (e) {
      const problem = e instanceof OnlineError ? e.problem : 'refused';
      this.samahan = { ...this.samahan, busy: false, problem };
      if (['no_strikes', 'giant_beaten', 'left'].includes(problem) && this.top() === l) this.back();
      this.render();
    }
  }
  /** Attacks a ruler of the rival samahan, in a battle that the server fights. */
  private async warGo(): Promise<void> {
    const l = this.top();
    if (l?.kind !== 'war-prep' || !this.online || this.samahan.busy) return;
    this.samahan = { ...this.samahan, busy: true, problem: null };
    this.render();
    try {
      await this.game.save();
      const report = await this.online.samahan.warFight(l.tag, { troops: this.army, formation: this.formation });
      this.samahan = { ...this.samahan, busy: false };
      this.duel = null;
      this.play(report);
      this.render();
    } catch (e) {
      const problem = e instanceof OnlineError ? e.problem : 'refused';
      this.samahan = { ...this.samahan, busy: false, problem };
      if (['war_over', 'no_attacks', 'fought'].includes(problem) && this.top() === l) { this.back(); void this.askSamahan(null, '', true); }
      this.render();
    }
  }
  /** Looks for news now and then, but only for kingdoms with a grown heir. */
  private watchMatches(v: KingdomView): void {
    if (!this.online || this.matches.busy || this.top()?.kind === 'battle' || (this.matchesAt > 0 && performance.now() - this.matchesAt < (this.tab === 'consorts' ? 60_000 : 600_000))) return;
    // A married heir needs only one look, for the name of the other family.
    if (v.heirs.some((h) => h.stage === 'adult' && h.name !== null && (!h.spouse || !this.matches.view))) void this.askMatches(null);
  }
  private typedName(): string { return this.root.querySelector<HTMLInputElement>('#ruler')?.value ?? ''; }
  private async askContest(): Promise<void> {
    if (!this.online || this.contest.busy) return;
    this.contest = { ...this.contest, busy: true, problem: null };
    this.render();
    try { this.contest = { view: await this.online.contest(), busy: false, problem: null }; } catch (e) {
      this.contest = { ...this.contest, busy: false, problem: e instanceof OnlineError ? e.problem : 'refused' };
    }
    this.render();
  }
  /** Does something in the ranking, if anything, then asks for the newest list. */
  private async askRanking(todo: ((r: OnlinePlay['ranking']) => Promise<void>) | null): Promise<void> {
    if (!this.online || this.ranking.busy) return;
    this.ranking = { ...this.ranking, busy: true, problem: null };
    this.render();
    try {
      await todo?.(this.online.ranking);
      this.ranking = { view: await this.online.ranking.view(), busy: false, problem: null, naming: false };
    } catch (e) {
      this.ranking = { ...this.ranking, busy: false, problem: e instanceof OnlineError ? e.problem : 'refused' };
    }
    this.render();
  }

  private render(): void {
    if (this.stopped) return;
    const { game } = this;
    const v = kingdomView(game.rules, game.document);
    dressUp(v.heroes.filter((h) => h.outfit?.worn).map((h) => h.id));
    const screen = [...this.layers].reverse().find((l) => SCREENS.includes(l.kind))?.kind;
    const top = this.top();
    let body: string;
    if (screen === 'battle' && this.report) body = battleScreen(this.report, this.frames[this.frame]!, this.speed, this.report.border ? null : v.heroes.find((h) => h.id === this.report?.leader)?.companion ?? null);
    else if (screen === 'results' && this.report?.giant) body = giantResultScreen(this.report);
    else if (screen === 'results' && this.report?.war) body = warResultScreen(this.report);
    else if (screen === 'results' && this.duel) body = arenaResultScreen(this.duel);
    else if (screen === 'results' && this.report?.border) body = borderResultScreen(this.report, v);
    else if (screen === 'results' && this.report?.challenge) body = trialResultScreen(this.report, v);
    else if (screen === 'results' && this.report) body = resultsScreen(this.report, v.stages[this.report.result.stage],
      this.report.reward && !this.report.repeat ? v.heroes.filter((h) => h.joinsAfterStage === this.report?.result.stage).map((h) => `${HERO[h.id]} has heard of your victory and joins your court.`).concat((Object.keys(CONSORT) as ConsortId[])
        .filter((id) => v.consorts[id].arrivesAfterStage === this.report?.result.stage).map((id) => `The road is safe again, and ${CONSORT[id].name} has come to your court.`)) : [], v.repeat, v.choices.find((c) => c.chosen === null && c.afterStage === this.report?.result.stage), v.finale);
    else if (screen === 'army') {
      const q = this.quote();
      if (this.count > q.max && !q.refusal) this.count = Math.max(0, q.max);
      body = armyScreen(v, this.pick, this.count, this.quote(), trainQuote(game.rules, game.document, this.pick, 1, this.rank, this.from).cost, this.rank, this.from, q.refusal?.building ?? '');
    } else if (this.tab === 'kingdom') body = kingdomScreen(v, this.online !== null, new Date().getHours(), samahanCalls(v, this.samahan) > 0);
    else if (this.tab === 'court') body = courtScreen(v, this.online !== null);
    else if (this.tab === 'heroes') body = heroesScreen(v);
    else if (this.tab === 'campaign') body = campaignScreen(v, this.chapter ?? currentChapter(v), this.online !== null, this.hard);
    else if (this.tab === 'consorts') body = familyScreen(v, this.online ? this.matches : null);
    else {
      const s = game.saveStatus;
      const age = s.state === 'saved' ? Math.max(0, game.document.lastSavedUtcMs - s.atUtcMs) : 0;
      body = moreScreen(s, age < 5000 ? 'just now' : `${span(age)} ago`, this.online);
    }

    let sheet: [string, string] | null = null;
    if (top?.kind === 'building') {
      sheet = buildingSheet(v, top.id);
      const mine = this.samahan.view?.mine;
      if (mine && v.buildings.some((x) => x.id === top.id && x.secondsLeft !== null) && !mine.builds.some((x) => x.me && x.building === top.id)) sheet = [sheet[0], `${sheet[1]}${button('Ask my samahan for help', 'samahan-ask', { wide: true, off: this.samahan.busy })}`];
    }
    else if (top?.kind === 'resource') sheet = resourceSheet(v, top.id);
    else if (top?.kind === 'person') sheet = personSheet(v, top.id, top.tab);
    else if (top?.kind === 'line') sheet = lineSheet(v, top.place, marchView(game.rules, game.document));
    else if (top?.kind === 'heir') sheet = heirSheet(v, top.index, this.online ? this.matches : null);
    else if (top?.kind === 'journeys') sheet = journeysSheet(v, top.index);
    else if (top?.kind === 'homecoming') sheet = homecomingSheet(v, top.index);
    else if (top?.kind === 'told') sheet = toldSheet(v, top.index, top.home);
    else if (top?.kind === 'border') sheet = borderSheet(v, top.index, this.army, this.formation, borderView(this.game.rules, this.game.document, { heir: top.index, stage: v.border.next, troops: this.army, formation: this.formation }));
    else if (top?.kind === 'neighbors') sheet = neighborsSheet(v);
    else if (top?.kind === 'folk') sheet = folkSheet(v, top.folk, top.parts, top.hero, (h) => envoyChoice(game.rules, game.document, top.folk, h));
    else if (top?.kind === 'trade') sheet = tradeSheet(v, top.folk, top.give, top.take, top.share, tradeQuote(game.rules, game.document, top.folk, top.give, top.take, top.share));
    else if (top?.kind === 'steward') sheet = stewardSheet(v);
    else if (top?.kind === 'bag') sheet = bagSheet(v);
    else if (top?.kind === 'shop') sheet = shopSheet(v, top.pick, this.payments !== null);
    else if (top?.kind === 'store') sheet = storeSheet(v, this.payments?.mode ?? null);
    else if (top?.kind === 'pack') sheet = packSheet(v, top, this.payments?.mode ?? null);
    else if (top?.kind === 'sea') sheet = seaSheet(v);
    else if (top?.kind === 'sail') sheet = sailSheet(v, top.ship, top.to, top.captain, (h) => sailQuote(game.rules, game.document, top.ship, top.to, h));
    else if (top?.kind === 'landed') sheet = landingSheet(top.landing);
    else if (top?.kind === 'smithy') sheet = smithySheet(v);
    else if (top?.kind === 'item') sheet = itemSheet(v, top.item);
    else if (top?.kind === 'discard') sheet = discardSheet(v, top.item);
    else if (top?.kind === 'place') sheet = placeSheet(v, top.hero, top.slot);
    else if (top?.kind === 'trial') sheet = trialPrepSheet(v, top.mode, top.n, this.army, this.formation, this.trial(top), this.ally);
    else if (top?.kind === 'tower') sheet = towerSheet(v, this.online !== null);
    else if (top?.kind === 'rematches') sheet = rematchesSheet(v);
    else if (top?.kind === 'habagat') sheet = habagatSheet(v);
    else if (top?.kind === 'tradition') sheet = traditionSheet(v, top.pick);
    else if (top?.kind === 'festival') sheet = festivalSheet(v);
    else if (top?.kind === 'arena') sheet = arenaSheet(this.arena);
    else if (top?.kind === 'arena-prep') {
      const d = game.document;
      sheet = arenaPrepSheet(v, top.rival, this.army, this.formation, marchView(game.rules, d), arenaRefusal(game.rules, d, { troops: this.army, formation: this.formation }), this.arena);
    }
    else if (top?.kind === 'ranking') sheet = rankingSheet(this.ranking, this.typedName(), top.tower);
    else if (top?.kind === 'contest') sheet = contestSheet(v, this.contest, top.tab, this.online !== null);
    else if (top?.kind === 'missions') sheet = missionsSheet(v, top.tab, top.group);
    else if (top?.kind === 'summon') sheet = summonSheet(v);
    else if (top?.kind === 'called') sheet = calledSheet(v, top.called);
    else if (top?.kind === 'posts') sheet = postsSheet(v);
    else if (top?.kind === 'post') sheet = postSheet(v, top.id);
    else if (top?.kind === 'council') sheet = councilSheet(v);
    else if (top?.kind === 'decide') sheet = decisionSheet(v, top.id, this.choice, top.verdict);
    else if (top?.kind === 'judge') sheet = judgeSheet(v, this.choice);
    else if (top?.kind === 'verdict') sheet = verdictSheet(v, top.heard);
    else if (top?.kind === 'talk') sheet = talkSheet(v, top.id, top.scene, top.path);
    else if (top?.kind === 'dates') sheet = datesSheet(v, top.id);
    else if (top?.kind === 'date') sheet = dateSheet(v, top.id, top.place, top.evening);
    else if (top?.kind === 'gifts') sheet = giftsSheet(v, top.id);
    else if (top?.kind === 'isles') sheet = islesSheet(v);
    else if (top?.kind === 'isle') sheet = isleSheet(v, top.id, top.news);
    else if (top?.kind === 'isle-tale') sheet = isleTaleSheet(v, top.id, top.tile);
    else if (top?.kind === 'isle-guide') sheet = isleGuideSheet(v);
    else if (top?.kind === 'animals') sheet = animalsSheet(v);
    else if (top?.kind === 'animal') sheet = animalSheet(v, top.id, top.said);
    else if (top?.kind === 'outfits') sheet = outfitSheet(v, top.id);
    else if (top?.kind === 'mail') sheet = mailSheet(v, this.arena);
    else if (top?.kind === 'letter') sheet = letterSheet(v, top.id);
    else if (top?.kind === 'town') sheet = townSheet(v);
    else if (top?.kind === 'visit') sheet = visitSheet(v, top.id);
    else if (top?.kind === 'samahan') sheet = samahanSheet(v, this.samahan, this.samahanTab, this.warOurs);
    else if (top?.kind === 'war-prep') sheet = warPrepSheet(v, top.tag, this.army, this.formation, marchView(game.rules, game.document), arenaRefusal(game.rules, game.document, { troops: this.army, formation: this.formation }), this.samahan);
    else if (top?.kind === 'samahan-banner') sheet = bannerSheet(this.samahan, this.flag, this.typedUnion());
    else if (top?.kind === 'samahan-leaving') sheet = leavingSheet(this.samahan);
    else if (top?.kind === 'samahan-member') sheet = memberSheet(this.samahan, top.tag);
    else if (top?.kind === 'giant-prep') sheet = giantPrepSheet(v, this.army, this.formation, marchView(game.rules, game.document), arenaRefusal(game.rules, game.document, { troops: this.army, formation: this.formation }), this.samahan);
    else if (top?.kind === 'match') sheet = matchSheet(v, top.index, this.matches);
    else if (top?.kind === 'suitor') sheet = suitorSheet(v, top.index, top.which, this.matches);
    else if (top?.kind === 'wedding') sheet = weddingSheet(v, top.index, this.online ? this.matches : null, top.gift);
    else if (top?.kind === 'street') sheet = streetSheet(v, top.id);
    else if (top?.kind === 'met') sheet = metSheet(v, top.was);
    else if (top?.kind === 'support') sheet = supportSheet(v, top.id);
    else if (top?.kind === 'visited') sheet = visitedSheet(v, top.was);
    else if (top?.kind === 'moment') sheet = momentSheet(v);
    else if (top?.kind === 'shared') sheet = sharedSheet(v, top.shared);
    else if (top?.kind === 'farewell') sheet = farewellSheet(v, top.said);
    else if (top?.kind === 'people') sheet = peopleSheet(v);
    else if (top?.kind === 'ruler') sheet = rulerSheet(v);
    else if (top?.kind === 'prep') sheet = prepSheet(v, top.stage, this.army, this.formation, this.prep(top.stage), this.ally);
    else if (top?.kind === 'welcome') sheet = welcomeSheet(top.data);
    else if (top?.kind === 'report' && this.report) sheet = reportSheet(this.report);
    else if (top?.kind === 'ask') sheet = this.askSheet(top.what);

    if (this.toast && performance.now() > this.toast.until) this.toast = null;
    const full = screen === 'battle';
    const key = screen ?? this.tab;
    const inert = sheet ? ' inert' : '';
    morph(this.root, `<div class="shell${full ? ' full' : ''}${key === 'court' ? ' open-air' : ''}"${inert}>${full ? '' : topBar(v)}
      ${game.saveStatus.state === 'failed' ? `<div class="unsaved" role="alert"><span>Not saved. Your progress is at risk.</span>${button('Retry', 'save')}</div>` : ''}
      ${!full && this.online?.sync() === 'offline' ? '<div class="unsaved calm" role="status"><span>No connection. Your progress is kept here and will be sent.</span></div>' : ''}
      <main data-key="${key}">${body}</main>${full ? '' : tabBar(screen ? '' : this.tab)}</div>
      ${sheet ? `<div class="scrim" data-key="scrim" data-act="close"></div><div class="sheet" data-key="${top?.kind}${top?.kind === 'ask' ? top.what : ''}" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">
        <div class="sheet-head"><h2 id="sheet-title">${sheet[0]}</h2><button type="button" class="round" data-act="close" aria-label="Close">${icon('i-close', 22)}</button></div><div class="sheet-body">${sheet[1]}</div></div>` : ''}
      <div class="toast${this.toast ? ' on' : ''}" data-key="toast" role="status">${this.toast?.text ?? ''}</div>`);
    this.placeCity();
    syncLive(this.root);
    if (this.root.dataset.fresh) {
      delete this.root.dataset.fresh;
      if (sheet) this.root.querySelector<HTMLElement>('.sheet')?.focus({ preventScroll: true });
    }
  }

  /** The city opens in the middle, then stays where the player left it. */
  private placeCity(): void {
    const c = this.root.querySelector<HTMLElement>('.city');
    if (c === this.city) return;
    this.city = c;
    if (!c) return;
    const spare = (): number => Math.max(1, c.scrollWidth - c.clientWidth);
    c.scrollLeft = this.cityAt * spare();
    c.addEventListener('scroll', () => { if (c.isConnected) this.cityAt = c.scrollLeft / spare(); }, { passive: true });
  }

  private trapFocus(e: KeyboardEvent): void {
    if (e.key !== 'Tab' || !this.sheetOpen()) return;
    const items = [...this.root.querySelectorAll<HTMLElement>('.sheet button:not([disabled]), .sheet input:not([tabindex="-1"])')];
    const first = items[0];
    const last = items.at(-1);
    if (e.shiftKey && (document.activeElement === first || document.activeElement?.classList.contains('sheet'))) { last?.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first?.focus(); e.preventDefault(); }
  }
}

/** Shown instead of the game when it cannot start safely. Saved data is never touched from here except by `startOver`. */
export function showProblem(root: HTMLElement, title: string, text: string, startOver?: () => void, again = 'Try again', go: () => void = () => location.reload()): void {
  root.innerHTML = `<div class="problem"><h1>${title}</h1><p>${text}</p>${button(again, 'reload', { kind: 'primary', wide: true })}${startOver ? button('Start a new kingdom', 'new', { kind: 'danger', wide: true }) : ''}</div>`;
  let sure = false;
  root.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-act]');
    if (b?.dataset.act === 'reload') go();
    if (b?.dataset.act !== 'new' || !startOver) return;
    if (sure) { root.onclick = null; root.innerHTML = ''; startOver(); } else { sure = true; b.textContent = 'Tap again to start over'; }
  };
}
