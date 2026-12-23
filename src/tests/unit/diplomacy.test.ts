import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { envoyChoice, kingdomView, tradeQuote } from '../../application/view';
import type { FactionId, TradeGood } from '../../content/game/diplomacy';
import type { MissionId } from '../../content/game/missions';
import {
  appoint, commanderFor, envoyWorth, heroBusy, holdFestival, maxGift, maxTrade, refreshDay, sendEnvoy, sendGift, setSail, tieStatus, trade, tradeRate, tradeSlots, welcomeEnvoy, type Outcome, type Tie,
} from '../../core/index';
import { G, T0, fresh, harness, levels, rich, upgrade, won } from '../fixtures/game';

const H = 3_600_000;
const DAY = 24 * H;
const must = <X>(r: Outcome<SaveDocument, X>): { state: SaveDocument } & X => { if (!r.ok) throw new Error(r.code); return r; };
const code = (r: Outcome<SaveDocument, unknown>): string => (r.ok ? 'ok' : r.code);
const land = (pantalan = 4, kl = 8): SaveDocument => ({ ...rich(levels(fresh(), { bahayHari: kl, kamalig: 5, pantalan }, 3)), stageStars: won(3, 3, 3) });
const tie = (d: SaveDocument, f: FactionId, t: Partial<Tie>): SaveDocument => ({ ...d, ties: { ...d.ties, [f]: { ...d.ties[f], ...t } } });
const store = (d: SaveDocument, r: Partial<SaveDocument['economy']['resources']>): SaveDocument => ({ ...d, economy: { ...d.economy, resources: { ...d.economy.resources, ...r } } });
const task = (d: SaveDocument, id: MissionId): SaveDocument => ({ ...d, missions: { ...d.missions, list: [{ id, progress: 0, claimed: false }] } });
const valid = (d: SaveDocument): void => expect(parseSaveDocument(d, G)).toEqual(d);

describe('gifts', () => {
  it('cost 50 Ginto a point, up to 5 points a day', () => {
    const r = must(sendGift(G, land(), 'amihan', 3));
    expect(r.gain).toBe(3);
    expect(r.state.economy.resources.ginto).toBe(1350);
    expect(r.state.ties.amihan).toMatchObject({ ugnayan: 3, gained: 3, gifted: 3, contactDay: fresh().sweep.dayIndex });
    valid(r.state);
    expect(code(sendGift(G, r.state, 'amihan', 3))).toBe('DAILY_LIMIT');
    const full = must(sendGift(G, r.state, 'amihan', 2)).state;
    expect(code(sendGift(G, full, 'amihan', 1))).toBe('DAILY_LIMIT');
    expect(code(sendGift(G, full, 'hagdanan', 1))).toBe('ok');
  });
  it('are worth 1.5 times as much to Ilaya, whose specialty is Ginto', () => {
    expect([1, 2, 3, 4].map((n) => must(sendGift(G, land(), 'ilaya', n)).gain)).toEqual([1, 3, 4, 5]);
    expect(maxGift(G, land(), 'ilaya')).toBe(4);
  });
  it('need Kingdom 3, a whole amount and enough Ginto', () => {
    expect(sendGift(G, land(4, 2), 'ilaya', 1)).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL', amount: 3 });
    for (const n of [0, 1.5, -1]) expect(code(sendGift(G, land(), 'ilaya', n))).toBe('INVALID_AMOUNT');
    expect(sendGift(G, store(land(), { ginto: 49 }), 'amihan', 1)).toMatchObject({ missing: { ginto: 1 } });
    expect(code(sendGift(G, land(), 'toString' as FactionId, 1))).toBe('NOT_READY');
  });
  it('and every other gain stop at +15 a day and at 100', () => {
    expect(must(sendGift(G, tie(land(), 'amihan', { gained: 13 }), 'amihan', 2)).gain).toBe(2);
    expect(code(sendGift(G, tie(land(), 'amihan', { gained: 13 }), 'amihan', 3))).toBe('DAILY_LIMIT');
    expect(must(holdFestival(G, tie(land(), 'amihan', { ugnayan: 97 }), 'amihan')).gain).toBe(3);
    expect(code(holdFestival(G, tie(land(), 'amihan', { ugnayan: 100 }), 'amihan'))).toBe('DAILY_LIMIT');
  });
});

describe('envoys', () => {
  it('are worth 4, plus Talino, plus 2 at home (SYS §19)', () => {
    const talino = commanderFor(G, land(), 'marikit').attributes.talino;
    expect(envoyWorth(G, land(), 'ilaya', 'marikit', T0)).toBe(6 + Math.floor(talino / 20));
    expect(envoyWorth(G, land(), 'amihan', 'marikit', T0)).toBe(4 + Math.floor(talino / 20));
    // The worked example: Marikit at level 10.
    let xp = 0;
    const at = (n: number): SaveDocument => ({ ...land(), heroXp: { ...fresh().heroXp, marikit: n } });
    while (commanderFor(G, at(xp), 'marikit').attributes.talino < 27.69) xp += 50;
    expect(envoyWorth(G, at(xp), 'ilaya', 'marikit', T0)).toBe(7);
  });
  it('travel for 4 hours, one to each people a day, and have no other duty', () => {
    const d = task(land(), 'envoy');
    const { state } = must(sendEnvoy(G, d, 'ilaya', 'marikit', T0));
    expect(state.economy.resources.dangal).toBe(80);
    expect(state.missions.list[0]!.progress).toBe(1);
    expect(state.ties.ilaya.ugnayan).toBe(0);
    expect(heroBusy(state, 'marikit')).toBe(true);
    expect(code(sendEnvoy(G, state, 'ilaya', 'bagwis', T0))).toBe('ENVOY_SENT');
    expect(code(sendEnvoy(G, state, 'amihan', 'marikit', T0))).toBe('HERO_BUSY');
    expect(code(sendEnvoy(G, state, 'amihan', 'gabriela', T0))).toBe('HERO_ABSENT');
    expect(code(appoint(G, state, 'pantalan', 'marikit', T0))).toBe('HERO_BUSY');
    const ship = { id: 1, kind: 'balangay' as const, durability: 100, readyUtcMs: T0 - 1, voyage: null };
    expect(code(setSail(G, { ...state, sea: { ...state.sea, ships: [ship], nextId: 2 } }, 1, 'coast', 'marikit', T0))).toBe('HERO_BUSY');
    expect(code(welcomeEnvoy(G, state, 'ilaya', T0 + 4 * H - 1))).toBe('NOT_READY');
    const home = must(welcomeEnvoy(G, state, 'ilaya', T0 + 4 * H));
    expect(home).toMatchObject({ hero: 'marikit', gain: envoyWorth(G, land(), 'ilaya', 'marikit', T0) });
    expect(home.state.ties.ilaya).toMatchObject({ ugnayan: home.gain, gained: home.gain, envoy: null });
    expect(heroBusy(home.state, 'marikit')).toBe(false);
    expect(code(sendEnvoy(G, home.state, 'ilaya', 'marikit', T0 + 5 * H))).toBe('ENVOY_SENT');
  });
  it('are helped by an heir who serves as envoy, +1 for each 25 Kalakalan', () => {
    const heir = { name: 'Likha', parent: null, bornUtcMs: T0 - 20 * DAY, born: { pamamahala: 50, digma: 50, kalakalan: 74 }, taughtMs: { pamamahala: 0, digma: 0, kalakalan: 0 }, tutor: null, role: 'envoy' as const, renown: 0, journeys: 0, journey: null, lastBattleUtcMs: null };
    const d = { ...land(), heirs: [heir] };
    expect(envoyWorth(G, d, 'amihan', 'marikit', T0) - envoyWorth(G, land(), 'amihan', 'marikit', T0)).toBe(2);
    expect(kingdomView(G, d).heirs[0]!.worth.envoy).toBe(2);
    valid(d);
  });
  it('bring only what the day still allows', () => {
    const out = tie(must(sendEnvoy(G, land(), 'ilaya', 'marikit', T0)).state, 'ilaya', { gained: 13, ugnayan: 13 });
    expect(must(welcomeEnvoy(G, out, 'ilaya', T0 + 4 * H)).gain).toBe(2);
  });
});

describe('festivals and days', () => {
  it('cost 60 Dangal for +8, once in 3 days', () => {
    const { state, gain } = must(holdFestival(G, land(), 'hagdanan'));
    expect(gain).toBe(8);
    expect(state.economy.resources.dangal).toBe(40);
    expect(holdFestival(G, state, 'hagdanan')).toMatchObject({ code: 'FESTIVAL_SOON', amount: 3 });
    const later = (n: number): SaveDocument => store(refreshDay(G, state, T0 + n * DAY, 1).state, { dangal: 100 });
    expect(holdFestival(G, later(2), 'hagdanan')).toMatchObject({ amount: 1 });
    expect(code(holdFestival(G, later(3), 'hagdanan'))).toBe('ok');
  });
  it('open the daily limits again and rest strong friendships after 3 days without contact', () => {
    const today = fresh().sweep.dayIndex;
    const d = { ...tie(tie(land(), 'ilaya', { ugnayan: 60, gained: 15, gifted: 5, contactDay: today }), 'amihan', { ugnayan: 41, contactDay: today }), trade: { slots: [{ readyUtcMs: 0, sent: 3000 }, { readyUtcMs: 0, sent: 0 }, { readyUtcMs: 0, sent: 0 }] } };
    const after = (n: number): SaveDocument => refreshDay(G, d, T0 + n * DAY, 1).state;
    expect(after(1).ties.ilaya).toMatchObject({ ugnayan: 60, gained: 0, gifted: 0 });
    expect(after(1).trade.slots[0]!.sent).toBe(0);
    expect([2, 3, 4, 10, 90].map((n) => after(n).ties.ilaya.ugnayan)).toEqual([60, 59, 58, 52, 40]);
    expect(after(9).ties.amihan.ugnayan).toBe(40);
    // Day by day gives the same as all at once.
    let step = d as SaveDocument;
    for (let i = 1; i <= 10; i++) step = refreshDay(G, step, T0 + i * DAY, 1).state;
    expect(step.ties.ilaya.ugnayan).toBe(52);
  });
  it('names each status by the SYS §19 ranges', () => {
    expect([-51, -50, -11, -10, 10, 11].map((n) => tieStatus(G, n))).toEqual(['hostile', 'wary', 'wary', 'neutral', 'neutral', 'friendly']);
  });
});

describe('trade', () => {
  const deal = { with: 'dagatPulo' as const, give: 'palay' as const, take: 'kahoy' as const };
  it('matches the worked example of SYS §21', () => {
    const d = store(tie(land(4), 'dagatPulo', { ugnayan: 20 }), { kahoy: 100 });
    expect(tradeRate(G, d, 'dagatPulo', 'kahoy')).toMatchObject({ rate: 1.1, harbor: expect.closeTo(0.94, 9), ties: expect.closeTo(1.02, 9), specialty: 1.2 });
    const r = must(trade(G, task(d, 'trade'), { ...deal, amount: 600 }, T0));
    expect(r.received).toBe(550);
    expect(r.state.economy.resources).toMatchObject({ palay: 900, kahoy: 650 });
    expect(r.state.missions.list[0]!.progress).toBe(1);
    expect(r.state.trade.slots[0]).toEqual({ readyUtcMs: T0 + 2 * H, sent: 600 });
    valid({ ...r.state, missions: d.missions });
    expect(tradeRate(G, d, 'amihan', 'kahoy').specialty).toBe(1.05);
    expect(tradeRate(G, d, 'ilaya', 'kahoy').specialty).toBe(1);
  });
  it('uses each trader once in 2 hours, for 1,500 at a time and 3,000 a day', () => {
    expect([1, 4, 5, 8, 9].map((n) => tradeSlots(G, land(n)))).toEqual([1, 1, 2, 2, 3]);
    let d = store(land(4), { palay: 2000, kahoy: 0 });
    expect(code(trade(G, d, { ...deal, amount: 1501 }, T0))).toBe('TRADE_LIMIT');
    d = must(trade(G, d, { ...deal, amount: 1500 }, T0)).state;
    expect(code(trade(G, d, { ...deal, amount: 10 }, T0 + 2 * H - 1))).toBe('TRADERS_AWAY');
    d = must(trade(G, store(d, { palay: 2000, kahoy: 0 }), { ...deal, amount: 1500 }, T0 + 2 * H)).state;
    expect(code(trade(G, d, { ...deal, amount: 10 }, T0 + 9 * H))).toBe('TRADE_LIMIT');
    const two = must(trade(G, store(land(5), { palay: 2000, kahoy: 0 }), { ...deal, amount: 500 }, T0)).state;
    expect(code(trade(G, two, { ...deal, amount: 500 }, T0))).toBe('ok');
  });
  it('refuses what cannot be done and changes nothing', () => {
    expect(trade(G, land(0), { ...deal, amount: 10 }, T0)).toMatchObject({ code: 'NEEDS_BUILDING', building: 'pantalan' });
    expect(code(trade(G, tie(land(), 'dagatPulo', { ugnayan: -51 }), { ...deal, amount: 10 }, T0))).toBe('TRADE_CLOSED');
    expect(code(trade(G, land(), { ...deal, take: 'palay', amount: 10 }, T0))).toBe('INVALID_AMOUNT');
    expect(code(trade(G, land(), { ...deal, give: 'dangal' as TradeGood, amount: 10 }, T0))).toBe('INVALID_AMOUNT');
    for (const amount of [0, 1.5, -5, NaN]) expect(code(trade(G, land(), { ...deal, amount }, T0))).toBe('INVALID_AMOUNT');
    expect(code(trade(G, store(land(), { palay: 5 }), { ...deal, amount: 10 }, T0))).toBe('NOT_ENOUGH_RESOURCES');
    expect(code(trade(G, store(land(), { kahoy: 1e6 }), { ...deal, amount: 10 }, T0))).toBe('STORAGE_FULL');
  });
  it('always accepts the largest amount it offers', () => {
    const goods: TradeGood[] = ['palay', 'kahoy', 'bakal', 'ginto'];
    for (const f of ['ilaya', 'amihan', 'kasultanan'] as const) for (const give of goods) for (const take of goods) for (const stock of [3, 777.7, 1900]) {
      if (give === take) continue;
      const d = store(land(4), { [give]: stock, [take]: 1234.5 });
      const amount = maxTrade(G, d, { with: f, give, take }, T0);
      const r = trade(G, d, { with: f, give, take, amount }, T0);
      expect(['ok', 'INVALID_AMOUNT']).toContain(code(r));
      if (!r.ok) expect(stock).toBe(3);
      else expect(r.state.economy.resources[give]).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('neighbors in the save, the view and the session', () => {
  it('upgrades v18 saves and refuses impossible ones', () => {
    const { ties: _t, trade: _r, ...rest } = fresh();
    expect(parseSaveDocument(upgrade(rest, 18), G)).toEqual(fresh());
    const d = must(sendEnvoy(G, land(), 'ilaya', 'marikit', T0)).state;
    valid(d);
    const envoy = d.ties.ilaya.envoy!;
    for (const bad of [
      tie(d, 'ilaya', { ugnayan: 101 }), tie(d, 'ilaya', { gained: 16 }), tie(d, 'ilaya', { gifted: 1 }), tie(d, 'amihan', { envoy }), tie(d, 'ilaya', { envoy: { ...envoy, hero: 'kudarat' } }),
      { ...d, posts: { seats: { pantalan: 'marikit' as const }, lastFreeUtcMs: null } }, { ...d, trade: { slots: [] } }, { ...d, ties: {} as never },
    ]) expect(() => parseSaveDocument(bad, G)).toThrow();
  });
  it('shows ties, choices and quotes', () => {
    const d = must(sendEnvoy(G, land(5), 'ilaya', 'marikit', T0)).state;
    const v = kingdomView(G, d);
    expect(v.neighbors).toMatchObject({ open: true, list: [{ id: 'ilaya', envoySent: true, gifts: [1, 3, 4, 5], envoy: { hero: 'marikit', secondsLeft: 4 * 3600 } }, { id: 'dagatPulo', gifts: [1, 2, 3, 4, 5], envoy: null }, {}, {}, {}] });
    expect(v.heroes.find((h) => h.id === 'marikit')).toMatchObject({ envoyTo: 'ilaya', busy: true });
    expect(v.trade.slots).toHaveLength(2);
    expect(envoyChoice(G, d, 'amihan', 'bagwis').refusal).toBeNull();
    const poor = store(d, { kahoy: 0 });
    const q = tradeQuote(G, poor, 'dagatPulo', 'palay', 'kahoy', 0.5);
    expect(q).toMatchObject({ amount: 750, refusal: null });
  });
  it('tells the player when an envoy is home', async () => {
    const { make, time } = harness();
    const g = make();
    await g.start();
    (g as unknown as { doc: SaveDocument }).doc = { ...land(), lastSavedUtcMs: g.document.lastSavedUtcMs };
    expect(g.sendEnvoy('ilaya', 'marikit').ok).toBe(true);
    time.pass(4 * H);
    g.tick();
    expect(g.takeNotices()).toContainEqual({ type: 'envoyHome', hero: 'marikit' });
    expect(g.welcomeEnvoy('ilaya').ok).toBe(true);
  });
});
