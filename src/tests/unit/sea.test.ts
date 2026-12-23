import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, sailQuote } from '../../application/view';
import type { DestinationId, ShipKind } from '../../content/game/sea';
import {
  NO_SQUADS, appoint, buildShip, checkBattle, commanderFor, heroBusy, squadsReady, playerSide, repairShip, seasonAt, seasonEndsAt, setLeader, setSail, voyageChance, voyageSlots, welcomeShip, type Outcome, type Ship,
} from '../../core/index';
import { G, T0, army, fresh, harness, levels, rich, upgrade, withTroops, won } from '../fixtures/game';

const H = 3_600_000;
const must = <X>(r: Outcome<SaveDocument, X>): { state: SaveDocument } & X => { if (!r.ok) throw new Error(r.code); return r; };
const code = (r: Outcome<SaveDocument, unknown>): string => (r.ok ? 'ok' : r.code);
const harbor = (pantalan: number): SaveDocument => ({ ...rich(levels(fresh(), { bahayHari: 8, kamalig: 5, pantalan }, 3)), stageStars: won(3, 3, 3) });
const boat = (id: number, over: Partial<Ship> = {}): Ship => ({ id, kind: 'balangay', durability: 100, readyUtcMs: T0 - 1, voyage: null, ...over });
const having = (d: SaveDocument, ...ships: Ship[]): SaveDocument => ({ ...d, sea: { ...d.sea, ships, nextId: 99 } });
/** The outcome of one voyage whose chance is set by hand. */
const land = (to: DestinationId, chance: number, seed = 1, d = harbor(6)) =>
  must(welcomeShip(G, having(d, boat(1, { voyage: { to, captain: 'habagat', startUtcMs: T0 - 9 * H, endUtcMs: T0, chance, seed } })), 1, T0));

describe('ships', () => {
  it('need the harbor, the cost, a free yard and room', () => {
    expect(buildShip(G, harbor(0), 'balangay', T0)).toMatchObject({ code: 'NEEDS_BUILDING', building: 'pantalan', amount: 1 });
    expect(buildShip(G, harbor(5), 'karakoa', T0)).toMatchObject({ code: 'NEEDS_BUILDING', amount: 6 });
    const { state } = must(buildShip(G, harbor(1), 'balangay', T0));
    expect(state.economy.resources).toMatchObject({ kahoy: 1350, bakal: 1480, ginto: 1460 });
    expect(state.sea.ships).toEqual([boat(1, { readyUtcMs: T0 + H / 2 })]);
    expect(parseSaveDocument(state, G)).toEqual(state);
    expect(code(buildShip(G, state, 'balangay', T0 + H / 2 - 1))).toBe('SHIPYARD_BUSY');
    expect(code(setSail(G, state, 1, 'coast', 'habagat', T0 + 1))).toBe('NO_SHIP');
    expect(code(buildShip(G, state, 'balangay', T0 + H / 2))).toBe('ok');
    expect(code(buildShip(G, having(harbor(1), boat(1), boat(2), boat(3), boat(4)), 'balangay', T0))).toBe('HARBOR_FULL');
    expect(buildShip(G, { ...harbor(1), economy: { ...harbor(1).economy, resources: { palay: 0, kahoy: 149, bakal: 20, ginto: 40, dangal: 0 } } }, 'balangay', T0)).toMatchObject({ missing: { kahoy: 1 } });
    expect(code(buildShip(G, harbor(1), 'toString' as ShipKind, T0))).toBe('NO_SHIP');
  });
  it('are repaired for 3 Kahoy a point and cannot sail below 30', () => {
    const s = having(harbor(1), boat(1, { durability: 29 }));
    expect(code(setSail(G, s, 1, 'coast', 'habagat', T0))).toBe('NEEDS_REPAIR');
    const fixed = must(repairShip(G, s, 1)).state;
    expect(fixed.economy.resources.kahoy).toBe(1500 - 213);
    expect(fixed.sea.ships[0]!.durability).toBe(100);
    expect(code(repairShip(G, fixed, 1))).toBe('NO_SHIP');
    expect(code(setSail(G, having(harbor(1), boat(1, { durability: 30 })), 1, 'coast', 'habagat', T0))).toBe('ok');
  });
});

describe('the chance of success', () => {
  it('matches the worked example of SYS §22', () => {
    const amihan = seasonAt(G, T0) === 'amihan' ? T0 : seasonEndsAt(G, T0);
    const c = voyageChance(G, harbor(3), 'balangay', 'strait', 'habagat', amihan);
    const a = commanderFor(G, harbor(3), 'habagat').attributes;
    expect(c.captain).toBeCloseTo((a.liksi + a.pamumuno + a.talino) * 1.25 * 0.003, 9);
    expect(c.ship).toBeCloseTo(0.08, 9);
    expect(c.risk).toBeCloseTo(0.25, 9);
    expect(c.chance).toBeCloseTo(0.4 + c.captain + 0.08 - 0.25, 9);
    expect(voyageChance(G, harbor(3), 'karakoa', 'strait', 'habagat', amihan + 84 * H).chance).toBeCloseTo(c.chance + 0.1 - 0.15, 9);
  });
  it('gives only navigators the 1.25, and stays between 5% and 95%', () => {
    const a = commanderFor(G, harbor(3), 'marikit').attributes;
    expect(voyageChance(G, harbor(3), 'balangay', 'coast', 'marikit', T0).captain).toBeCloseTo((a.liksi + a.pamumuno + a.talino) * 0.003, 9);
    const many = { ...harbor(6), heroStars: { ...fresh().heroStars, habagat: 5 }, heroXp: { ...fresh().heroXp, habagat: 9e6 } };
    expect(voyageChance(G, many, 'karakoa', 'coast', 'habagat', T0).chance).toBe(0.95);
  });
  it('changes season every 84 hours', () => {
    const end = seasonEndsAt(G, T0);
    expect(end - T0).toBeLessThanOrEqual(84 * H);
    expect(seasonAt(G, end - 1)).toBe(seasonAt(G, T0));
    expect(seasonAt(G, end)).not.toBe(seasonAt(G, T0));
    expect(seasonAt(G, end + 84 * H)).toBe(seasonAt(G, T0));
  });
});

describe('setting sail', () => {
  const s = having(harbor(3), boat(1), boat(2));
  it('needs an open destination, a free hero and a place for a voyage', () => {
    expect(voyageSlots(G, harbor(4))).toBe(1);
    expect(voyageSlots(G, harbor(5))).toBe(2);
    expect(setSail(G, s, 1, 'openSea', 'habagat', T0)).toMatchObject({ code: 'NEEDS_BUILDING', amount: 6 });
    expect(code(setSail(G, s, 1, 'coast', 'gabriela', T0))).toBe('HERO_ABSENT');
    expect(code(setSail(G, s, 7, 'coast', 'habagat', T0))).toBe('NO_SHIP');
    expect(code(setSail(G, s, 1, 'toString' as DestinationId, 'habagat', T0))).toBe('NO_SHIP');
    const posted = must(appoint(G, s, 'pantalan', 'habagat', T0)).state;
    expect(code(setSail(G, posted, 1, 'coast', 'habagat', T0))).toBe('HERO_BUSY');
    const away = must(setSail(G, s, 1, 'coast', 'habagat', T0)).state;
    expect(parseSaveDocument(away, G)).toEqual(away);
    expect(code(setSail(G, away, 2, 'coast', 'marikit', T0))).toBe('VOYAGES_FULL');
    expect(code(setSail(G, away, 1, 'coast', 'marikit', T0))).toBe('NO_SHIP');
    expect(code(repairShip(G, away, 1))).toBe('NO_SHIP');
  });
  it('keeps the captain from every other duty until the ship is welcomed', () => {
    const away = must(setSail(G, { ...withTroops(s, army(50)), squads: { ...NO_SQUADS, bantay: 'habagat' as const } }, 1, 'coast', 'habagat', T0)).state;
    expect(heroBusy(away, 'habagat')).toBe(true);
    expect(squadsReady(away, army(50))).toEqual(NO_SQUADS);
    expect(playerSide(G, away, { stage: 1, troops: army(50), formation: 'hanay' }, T0).squads).toEqual({});
    expect(code(setLeader(G, away, 'habagat'))).toBe('HERO_BUSY');
    expect(code(appoint(G, away, 'pantalan', 'habagat', T0))).toBe('HERO_BUSY');
    const led = must(setSail(G, withTroops(s, army(50)), 1, 'coast', 'bagwis', T0)).state;
    expect(checkBattle(G, led, { stage: 1, troops: army(50), formation: 'hanay' })?.code).toBe('COMMANDER_AWAY');
    expect(code(welcomeShip(G, away, 1, T0 + H - 1))).toBe('NOT_READY');
    const home = must(welcomeShip(G, away, 1, T0 + H)).state;
    expect(heroBusy(home, 'habagat')).toBe(false);
    expect(parseSaveDocument(home, G)).toEqual(home);
  });
  it('counts as a daily mission', () => {
    const m = { ...s, missions: { ...s.missions, list: [{ id: 'expedition' as const, progress: 0, claimed: false }] } };
    expect(must(setSail(G, m, 1, 'coast', 'habagat', T0)).state.missions.list[0]!.progress).toBe(1);
  });
  it('has its result fixed when it leaves', () => {
    const away = must(setSail(G, s, 1, 'coast', 'habagat', T0)).state;
    const later = { ...away, heroXp: { ...away.heroXp, habagat: 9e6 }, battleSeed: 5 };
    expect(must(welcomeShip(G, away, 1, T0 + H)).landing).toEqual(must(welcomeShip(G, later, 1, T0 + 50 * H)).landing);
    expect(away.sea.seed).not.toBe(s.sea.seed);
  });
});

describe('coming home', () => {
  it('brings the full reward, or 30% of the goods after a failure', () => {
    const good = land('coast', 1);
    expect(good.landing).toMatchObject({ success: true, granted: { resources: { ginto: 120, kahoy: 80 }, items: { aralSmall: 1 } }, durability: 90 });
    expect(good.state.economy.resources).toMatchObject({ ginto: 1620, kahoy: 1580 });
    expect(good.state.inventory.aralSmall).toBe(1);
    const bad = land('openSea', 0);
    expect(bad.landing).toMatchObject({ success: false, granted: { resources: { dangal: 12, ginto: 360 }, items: {} }, fragments: 0, durability: 70 });
    expect(bad.state.sea.ships[0]!.voyage).toBeNull();
  });
  it('finds Fragments and tokens as often as the rules say, in a valid save', () => {
    let strait = 0;
    let open = 0;
    for (let seed = 0; seed < 2000; seed++) {
      const a = land('strait', 1, seed);
      const b = land('openSea', 1, seed);
      if (a.landing.fragments === 3) strait++;
      if (b.landing.fragments === 5) { open++; expect(b.landing.granted.items.panawagan).toBe(1); } else expect(b.landing.granted.items.panawagan).toBeUndefined();
    }
    expect(strait / 2000).toBeGreaterThan(0.21);
    expect(strait / 2000).toBeLessThan(0.29);
    expect(open / 2000).toBeGreaterThan(0.36);
    expect(open / 2000).toBeLessThan(0.44);
    const found = Array.from({ length: 50 }, (_, i) => land('strait', 1, i)).find((r) => r.landing.fragments > 0)!.state;
    expect(found.summon.fragments).toBe(3);
    expect(parseSaveDocument(found, G)).toEqual(found);
    expect(() => parseSaveDocument({ ...found, sea: { ...found.sea, fragments: 0 } }, G)).toThrow();
  });
  it('succeeds about as often as its chance', () => {
    const wins = Array.from({ length: 2000 }, (_, seed) => land('coast', 0.6, seed * 7919)).filter((r) => r.landing.success).length;
    expect(wins / 2000).toBeGreaterThan(0.56);
    expect(wins / 2000).toBeLessThan(0.64);
  });
});

describe('ships in the save, the view and the session', () => {
  it('upgrades v17 saves and refuses impossible harbors', () => {
    const { sea: _s, ...rest } = fresh();
    expect(parseSaveDocument(upgrade(rest, 17), G)).toEqual(fresh());
    const voyage = { to: 'coast' as const, captain: 'habagat' as const, startUtcMs: T0, endUtcMs: T0 + H, chance: 0.5, seed: 1 };
    expect(() => parseSaveDocument(having(harbor(5), boat(1, { voyage })), G)).not.toThrow();
    for (const bad of [
      having(harbor(0), boat(1)), having(harbor(5), boat(1), boat(1)), having(harbor(5), boat(99)), having(harbor(5), boat(1, { durability: 101 })), having(harbor(5), boat(1, { kind: 'raft' as never })),
      having(harbor(5), boat(1, { voyage }), boat(2, { voyage })), having(harbor(1), boat(1, { voyage }), boat(2, { voyage: { ...voyage, captain: 'bagwis' } })),
      having(harbor(5), boat(1, { voyage: { ...voyage, captain: 'kudarat' } })), having(harbor(5), boat(1, { voyage: { ...voyage, chance: 2 } })),
      { ...having(harbor(5), boat(1, { voyage })), posts: { seats: { pantalan: 'habagat' as const }, lastFreeUtcMs: null } },
    ]) expect(() => parseSaveDocument(bad, G)).toThrow();
  });
  it('shows ships, captains and quotes', () => {
    const away = must(setSail(G, having(harbor(5), boat(1), boat(2, { durability: 90 })), 1, 'strait', 'habagat', T0)).state;
    const v = kingdomView(G, away);
    expect(v.sea).toMatchObject({ slots: 2, used: 1, nextSlot: null, ships: [{ voyage: { to: 'strait', secondsLeft: 4 * 3600 } }, { repair: { cost: { kahoy: 30 }, refusal: null }, voyage: null }] });
    expect(v.heroes.find((h) => h.id === 'habagat')).toMatchObject({ sails: 'strait', busy: true });
    expect(sailQuote(G, away, 2, 'coast', 'habagat').refusal?.code).toBe('HERO_BUSY');
    expect(sailQuote(G, away, 2, 'coast', 'marikit').refusal).toBeNull();
  });
  it('tells the player when a ship is ready and when it is home', async () => {
    const { make, time } = harness();
    const g = make();
    await g.start();
    const doc = { ...harbor(3), lastSavedUtcMs: g.document.lastSavedUtcMs };
    (g as unknown as { doc: SaveDocument }).doc = doc;
    expect(g.buildShip('balangay').ok).toBe(true);
    time.pass(H / 2);
    g.tick();
    expect(g.takeNotices()).toContainEqual({ type: 'shipReady' });
    expect(g.setSail(1, 'coast', 'habagat').ok).toBe(true);
    time.pass(H);
    g.tick();
    expect(g.takeNotices()).toContainEqual({ type: 'shipHome', captain: 'habagat' });
    g.tick();
    expect(g.takeNotices().filter((n) => n.type === 'shipHome')).toEqual([]);
    expect(g.welcomeShip(1).ok).toBe(true);
  });
});
