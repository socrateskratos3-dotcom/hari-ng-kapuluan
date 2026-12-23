import type { FactionId, RequestDef, TradeGood, TrialDef, TrialId } from '../../content/game/diplomacy';
import type { HeroId } from '../../content/heroes/roster';
import type { Cost, GameRules } from '../../content/game/types';
import { trySpend } from '../economy/rates';
import { aptitude } from './heirs';
import { commanderFor, heroBusy } from './leader';
import { countGift } from './festival';
import { countMission } from './missions';
import { countBond } from './week';
import { heroJoined } from './posts';
import { courtSignature } from './signature';
import { buildingLevel, capOf, kingdomLevel, shortfall, type GameState, type Outcome, type Refusal } from './state';

export interface Tie {
  /** Ugnayan, -100 to 100. */
  readonly ugnayan: number;
  /** Ugnayan gained today, and how much of it by gifts. */
  readonly gained: number; readonly gifted: number;
  /** Days (as in `sweep.dayIndex`) of the last envoy, festival and contact of any kind. */
  readonly envoyDay: number | null; readonly festivalDay: number | null; readonly contactDay: number | null;
  /** Day of the last answered request, and how many were answered. */
  readonly requestDay: number | null; readonly answered: number;
  readonly trials: readonly TrialId[];
  readonly pact: boolean;
  /** The hero who came to the player's court after the pact. */
  readonly guest: HeroId | null;
  readonly envoy: { readonly hero: HeroId; readonly startUtcMs: number; readonly endUtcMs: number; readonly worth: number } | null;
}
export type Ties = Readonly<Record<FactionId, Tie>>;
/** `sent` = Value Units given today. */
export interface TradeState { readonly slots: readonly { readonly readyUtcMs: number; readonly sent: number }[] }

export const factionIds = (rules: GameRules): FactionId[] => Object.keys(rules.diplomacy.specialty) as FactionId[];
export const STRANGER_TIE: Tie = { ugnayan: 0, gained: 0, gifted: 0, envoyDay: null, festivalDay: null, contactDay: null, requestDay: null, answered: 0, trials: [], pact: false, guest: null, envoy: null };
export const newTies = (rules: GameRules): Ties => Object.fromEntries(factionIds(rules).map((f) => [f, STRANGER_TIE])) as Record<FactionId, Tie>;
export const newTrade = (rules: GameRules): TradeState => ({ slots: rules.trade.slotLevels.map(() => ({ readyUtcMs: 0, sent: 0 })) });

export type TieStatus = 'hostile' | 'wary' | 'neutral' | 'friendly';
export function tieStatus(rules: GameRules, ugnayan: number): TieStatus {
  const s = rules.diplomacy.status;
  return ugnayan < s.hostileBelow ? 'hostile' : ugnayan < s.waryBelow ? 'wary' : ugnayan >= s.friendlyFrom ? 'friendly' : 'neutral';
}
/** What can still be gained today. */
export const tieRoom = (rules: GameRules, t: Tie): number => Math.max(0, Math.min(rules.diplomacy.dailyGain - t.gained, rules.diplomacy.limit - t.ugnayan));

const withTie = <S extends GameState>(s: S, f: FactionId, c: Partial<Tie>): S =>
  countBond({ ...s, ties: { ...s.ties, [f]: { ...s.ties[f], contactDay: s.sweep.dayIndex, ...c } } }, f, (c.ugnayan ?? s.ties[f].ugnayan) - s.ties[f].ugnayan);
const LIMIT: Refusal = { ok: false, code: 'DAILY_LIMIT' };
function closed(rules: GameRules, s: GameState, f: FactionId): Refusal | null {
  if (!Object.hasOwn(rules.diplomacy.specialty, f)) return { ok: false, code: 'NOT_READY' };
  return kingdomLevel(s) < rules.diplomacy.unlockKL ? { ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: rules.diplomacy.unlockKL } : null;
}
const pay = <S extends GameState>(s: S, cost: Cost): S | Refusal => {
  const economy = trySpend(s.economy, cost);
  return economy ? { ...s, economy } : { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
};
const refused = (x: GameState | Refusal): x is Refusal => 'ok' in x;

const giftScale = (rules: GameRules, f: FactionId): number => (rules.diplomacy.specialty[f] === 'ginto' ? rules.diplomacy.gift.specialty : 1);
const giftRoom = (rules: GameRules, t: Tie): number => Math.min(tieRoom(rules, t), rules.diplomacy.gift.perDay - t.gifted);
/** Gifts of 50 Ginto that still count today. */
export const maxGift = (rules: GameRules, s: GameState, f: FactionId): number => Math.ceil(giftRoom(rules, s.ties[f]) / giftScale(rules, f));
export const giftGain = (rules: GameRules, s: GameState, f: FactionId, parts: number): number =>
  Math.min(giftRoom(rules, s.ties[f]), Math.floor(parts * giftScale(rules, f)));

/** SYS §19. PROVISIONAL - NOT CANON: a gift that could add nothing is refused, so no Ginto is wasted. */
export function sendGift<S extends GameState>(rules: GameRules, s: S, f: FactionId, parts: number): Outcome<S, { readonly gain: number }> {
  const no = closed(rules, s, f);
  if (no) return no;
  if (!Number.isInteger(parts) || parts < 1) return { ok: false, code: 'INVALID_AMOUNT' };
  if (parts > maxGift(rules, s, f)) return LIMIT;
  const paid = pay(s, { ginto: parts * rules.diplomacy.gift.ginto });
  if (refused(paid)) return paid;
  const t = s.ties[f];
  const gain = giftGain(rules, s, f, parts);
  // The harvest festival counts one gift a day to each people.
  const given = countMission(rules, withTie(paid, f, { ugnayan: t.ugnayan + gain, gained: t.gained + gain, gifted: t.gifted + gain }), 'gift', 1);
  return { ok: true, gain, state: t.gifted === 0 ? countGift(rules, given) : given };
}

/** SYS §23: an heir who serves as envoy adds +1 for each 25 Kalakalan. */
export const heirEnvoyWorth = (rules: GameRules, h: GameState['heirs'][number], now: number): number =>
  Math.floor(aptitude(rules, h, rules.heirs.roles.envoy, now) / rules.diplomacy.envoy.perKalakalan);
export function envoyWorth(rules: GameRules, s: GameState, f: FactionId, hero: HeroId, now: number): number {
  const e = rules.diplomacy.envoy;
  return e.base + Math.floor(commanderFor(rules, s, hero).attributes.talino / e.perTalino + 1e-9) + (rules.diplomacy.homes[hero] === f ? e.home : 0)
    + s.heirs.reduce((n, h) => (h.role === 'envoy' ? n + heirEnvoyWorth(rules, h, now) : n), 0);
}
export function sendEnvoy<S extends GameState>(rules: GameRules, s: S, f: FactionId, hero: HeroId, now: number): Outcome<S> {
  const no = closed(rules, s, f);
  if (no) return no;
  if (!Object.hasOwn(rules.heroes.roster, hero) || !heroJoined(rules.heroes, s, hero)) return { ok: false, code: 'HERO_ABSENT' };
  if (s.ties[f].envoy || s.ties[f].envoyDay === s.sweep.dayIndex) return { ok: false, code: 'ENVOY_SENT' };
  if (heroBusy(s, hero)) return { ok: false, code: 'HERO_BUSY' };
  const paid = pay(s, { dangal: rules.diplomacy.envoy.dangal });
  if (refused(paid)) return paid;
  const envoy = { hero, startUtcMs: now, endUtcMs: now + rules.diplomacy.envoy.ms, worth: envoyWorth(rules, s, f, hero, now) };
  return { ok: true, state: countMission(rules, withTie(paid, f, { envoy, envoyDay: s.sweep.dayIndex }), 'envoy', 1) };
}
/** PROVISIONAL - NOT CANON: the envoy's Ugnayan counts on the day they are welcomed home. */
export function welcomeEnvoy<S extends GameState>(rules: GameRules, s: S, f: FactionId, now: number): Outcome<S, { readonly gain: number; readonly hero: HeroId }> {
  const t = Object.hasOwn(s.ties, f) ? s.ties[f] : null;
  if (!t?.envoy || t.envoy.endUtcMs > now) return { ok: false, code: 'NOT_READY' };
  const gain = Math.min(t.envoy.worth, tieRoom(rules, t));
  return { ok: true, gain, hero: t.envoy.hero, state: withTie(s, f, { ugnayan: t.ugnayan + gain, gained: t.gained + gain, envoy: null }) };
}

export function holdFestival<S extends GameState>(rules: GameRules, s: S, f: FactionId): Outcome<S, { readonly gain: number }> {
  const no = closed(rules, s, f);
  if (no) return no;
  const { dangal, gain: full, everyDays } = rules.diplomacy.festival;
  const t = s.ties[f];
  const wait = t.festivalDay === null ? 0 : t.festivalDay + everyDays - s.sweep.dayIndex;
  if (wait > 0) return { ok: false, code: 'FESTIVAL_SOON', amount: wait };
  const gain = Math.min(full, tieRoom(rules, t));
  if (gain === 0) return LIMIT;
  const paid = pay(s, { dangal });
  if (refused(paid)) return paid;
  return { ok: true, gain, state: withTie(paid, f, { ugnayan: t.ugnayan + gain, gained: t.gained + gain, festivalDay: s.sweep.dayIndex }) };
}

/** SYS §19: allied = a pact and Ugnayan of 50 or more. */
export const isAllied = (rules: GameRules, s: GameState, f: FactionId): boolean =>
  Object.hasOwn(s.ties, f) && s.ties[f].pact && s.ties[f].ugnayan >= rules.diplomacy.pact.ugnayan;

/** PROVISIONAL - NOT CANON: a friendly people has one request a day; it passes with the day, at no cost, if left unanswered. */
export function openRequest(rules: GameRules, s: GameState, f: FactionId): RequestDef | null {
  const t = s.ties[f];
  const chain = rules.diplomacy.requests[f];
  if (closed(rules, s, f) || t.ugnayan < rules.diplomacy.status.friendlyFrom || t.requestDay === s.sweep.dayIndex) return null;
  return chain[t.answered % chain.length] ?? null;
}
export function answerRequest<S extends GameState>(rules: GameRules, s: S, f: FactionId, help: boolean): Outcome<S, { readonly change: number }> {
  const q = Object.hasOwn(s.ties, f) ? openRequest(rules, s, f) : null;
  if (!q) return { ok: false, code: 'NO_REQUEST' };
  const t = s.ties[f];
  const answered = { requestDay: s.sweep.dayIndex, answered: t.answered + 1 };
  if (!help) {
    const ugnayan = Math.max(-rules.diplomacy.limit, t.ugnayan + rules.diplomacy.request.decline);
    return { ok: true, change: ugnayan - t.ugnayan, state: withTie(s, f, { ...answered, ugnayan }) };
  }
  const paid = pay(s, q.cost);
  if (refused(paid)) return paid;
  const gain = Math.min(rules.diplomacy.request.accept, tieRoom(rules, t));
  return { ok: true, change: gain, state: withTie(paid, f, { ...answered, ugnayan: t.ugnayan + gain, gained: t.gained + gain }) };
}

/** How far a trial that is not paid for has come. */
export const trialProgress = (s: GameState, t: TrialDef): boolean =>
  (t.stage === undefined || (s.stageStars[t.stage - 1] ?? 0) > 0) && (t.judged === undefined || s.court.judged >= t.judged);
export function passTrial<S extends GameState>(rules: GameRules, s: S, f: FactionId, id: TrialId): Outcome<S> {
  const no = closed(rules, s, f);
  if (no) return no;
  const t = rules.diplomacy.trials[f].list.find((x) => x.id === id);
  if (!t || s.ties[f].trials.includes(id)) return { ok: false, code: 'NO_REQUEST' };
  if (s.ties[f].ugnayan < rules.diplomacy.pact.ugnayan) return { ok: false, code: 'NEEDS_UGNAYAN', amount: rules.diplomacy.pact.ugnayan };
  if (!trialProgress(s, t)) return { ok: false, code: 'TRIAL_NOT_MET' };
  const paid = pay(s, t.cost ?? {});
  return refused(paid) ? paid : { ok: true, state: withTie(paid, f, { trials: [...s.ties[f].trials, id] }) };
}
export function signPact<S extends GameState>(rules: GameRules, s: S, f: FactionId): Outcome<S> {
  const no = closed(rules, s, f);
  if (no) return no;
  const { ugnayan, dangal } = rules.diplomacy.pact;
  const t = s.ties[f];
  if (t.pact) return { ok: false, code: 'NO_REQUEST' };
  if (t.ugnayan < ugnayan) return { ok: false, code: 'NEEDS_UGNAYAN', amount: ugnayan };
  if (t.trials.length < rules.diplomacy.trials[f].needed) return { ok: false, code: 'TRIAL_NOT_MET' };
  const paid = pay(s, { dangal });
  return refused(paid) ? paid : { ok: true, state: withTie(paid, f, { pact: true }) };
}
/** Who this people could send to the player's court: SYS §8, a Karaniwan or Bihira hero of theirs who has not joined yet. */
export const guestOf = (rules: GameRules, s: GameState, f: FactionId): HeroId | null =>
  s.ties[f].guest !== null ? null : (Object.keys(rules.diplomacy.homes) as HeroId[]).find((h) => rules.diplomacy.homes[h] === f &&
    rules.heroes.roster[h].joinsAfterStage === null && rules.diplomacy.guest.rarities.includes(rules.heroes.roster[h].rarity) && !heroJoined(rules.heroes, s, h)) ?? null;
export function inviteGuest<S extends GameState>(rules: GameRules, s: S, f: FactionId): Outcome<S, { readonly hero: HeroId }> {
  if (!isAllied(rules, s, f)) return { ok: false, code: 'NOT_ALLIED' };
  const hero = guestOf(rules, s, f);
  if (!hero) return { ok: false, code: 'HERO_ABSENT' };
  const paid = pay(s, { dangal: rules.diplomacy.guest.dangal });
  return refused(paid) ? paid : { ok: true, hero, state: withTie(paid, f, { guest: hero }) };
}

/** Starts a new day: daily limits open again, and strong ties cool by 1 for each day after three without contact. */
export function refreshTies<S extends GameState>(rules: GameRules, s: S, lastDay: number): S {
  const { above, afterDays } = rules.diplomacy.decay;
  const cool = (t: Tie): number => {
    const days = Math.max(0, s.sweep.dayIndex - Math.max(lastDay, (t.contactDay ?? lastDay) + afterDays - 1));
    return t.ugnayan > above && !t.envoy ? Math.max(above, t.ugnayan - days) : t.ugnayan;
  };
  return {
    ...s, trade: { slots: s.trade.slots.map((x) => ({ ...x, sent: 0 })) },
    ties: Object.fromEntries(factionIds(rules).map((f) => [f, { ...s.ties[f], ugnayan: cool(s.ties[f]), gained: 0, gifted: 0 }])) as Record<FactionId, Tie>,
  };
}

export interface TradeDeal { readonly with: FactionId; readonly give: TradeGood; readonly take: TradeGood; readonly amount: number }
/** SYS §21: how much of the full value comes back, and what each part does. */
export function tradeRate(rules: GameRules, s: GameState, f: FactionId, take: TradeGood): { readonly rate: number; readonly harbor: number; readonly ties: number; readonly specialty: number; readonly heroes: number } {
  const t = rules.trade;
  const special = rules.diplomacy.specialty[f];
  const harbor = t.base + t.perLevel * buildingLevel(s, 'pantalan');
  const ties = 1 + t.perUgnayan * s.ties[f].ugnayan;
  const specialty = special === take ? t.specialty : special === 'dangal' ? t.noSpecialty : 1;
  const heroes = 1 + courtSignature(rules, s, 'trade');
  return { rate: Math.min(t.best, harbor * ties * specialty * heroes), harbor, ties, specialty, heroes };
}
export const tradeSlots = (rules: GameRules, s: GameState): number => rules.trade.slotLevels.filter((l) => buildingLevel(s, 'pantalan') >= l).length;
/** The rested slot with the most volume left today; -1 when there is none. */
function freeSlot(rules: GameRules, s: GameState, now: number): number {
  let best = -1;
  s.trade.slots.slice(0, tradeSlots(rules, s)).forEach((x, i) => {
    if (x.readyUtcMs <= now && x.sent < rules.trade.dailyUnits && (best < 0 || x.sent < s.trade.slots[best]!.sent)) best = i;
  });
  return best;
}
const EPS = 1e-6;
export const tradeReturn = (rules: GameRules, s: GameState, d: TradeDeal): number =>
  Math.floor((d.amount * rules.trade.units[d.give] / rules.trade.units[d.take]) * tradeRate(rules, s, d.with, d.take).rate + EPS);
/** The largest amount a free slot, the stock and the storage allow. */
export function maxTrade(rules: GameRules, s: GameState, d: Omit<TradeDeal, 'amount'>, now: number): number {
  const i = freeSlot(rules, s, now);
  if (i < 0 || d.give === d.take) return 0;
  const { units, maxUnits, dailyUnits } = rules.trade;
  const space = Math.max(0, Math.floor(capOf(rules, s.economy, d.take) - s.economy.resources[d.take]));
  const fits = (space * units[d.take]) / (units[d.give] * tradeRate(rules, s, d.with, d.take).rate);
  return Math.max(0, Math.floor(Math.min(s.economy.resources[d.give], Math.min(maxUnits, dailyUnits - s.trade.slots[i]!.sent) / units[d.give], fits) + EPS));
}
/** PROVISIONAL - NOT CANON: what would not fit in storage cannot be traded for, so nothing is lost. */
export function trade<S extends GameState>(rules: GameRules, s: S, d: TradeDeal, now: number): Outcome<S, { readonly received: number }> {
  const { units, restMs, slotLevels, maxUnits, dailyUnits } = rules.trade;
  if (tradeSlots(rules, s) === 0) return { ok: false, code: 'NEEDS_BUILDING', building: 'pantalan', amount: slotLevels[0] ?? 1 };
  if (!Object.hasOwn(rules.diplomacy.specialty, d.with) || !Object.hasOwn(units, d.give) || !Object.hasOwn(units, d.take) || d.give === d.take) return { ok: false, code: 'INVALID_AMOUNT' };
  if (tieStatus(rules, s.ties[d.with].ugnayan) === 'hostile') return { ok: false, code: 'TRADE_CLOSED' };
  const open = s.trade.slots.slice(0, tradeSlots(rules, s));
  if (open.every((x) => x.sent >= dailyUnits)) return { ok: false, code: 'TRADE_LIMIT' };
  const i = freeSlot(rules, s, now);
  if (i < 0) return { ok: false, code: 'TRADERS_AWAY' };
  const room = capOf(rules, s.economy, d.take) - s.economy.resources[d.take];
  if (room < 1) return { ok: false, code: 'STORAGE_FULL' };
  const received = Number.isInteger(d.amount) && d.amount > 0 ? tradeReturn(rules, s, d) : 0;
  if (received < 1) return { ok: false, code: 'INVALID_AMOUNT' };
  if (received > room) return { ok: false, code: 'STORAGE_FULL' };
  const value = d.amount * units[d.give];
  if (value > Math.min(maxUnits, dailyUnits - s.trade.slots[i]!.sent) + EPS) return { ok: false, code: 'TRADE_LIMIT' };
  const cost = { [d.give]: d.amount };
  const paid = trySpend(s.economy, cost);
  if (!paid) return { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: shortfall(s.economy, cost) ?? {} };
  const economy = { ...paid, resources: { ...paid.resources, [d.take]: paid.resources[d.take] + received } };
  const slots = s.trade.slots.map((x, j) => (j === i ? { readyUtcMs: now + restMs, sent: Math.min(dailyUnits, x.sent + value) } : x));
  return { ok: true, received, state: countMission(rules, withTie({ ...s, economy, trade: { slots } }, d.with, {}), 'trade', 1) };
}
