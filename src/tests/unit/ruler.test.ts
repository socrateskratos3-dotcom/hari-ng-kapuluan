import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import {
  NO_BONUSES, addRulerXp, buildOrders, cancelUpgrade, claimMission, completeUpgrade, fightStage, helpBuild, productionBonuses, rulerLevel, rulerLevelAt, rulerXpAt, rulerXpToNext, setSail,
  startUpgrade, summonHeroes, takeRulerGifts, welcomeShip, type Outcome,
} from '../../core/index';
import { RULER_TITLE } from '../../ui/ruler-text';
import { G, T0, army, fresh, harness, levels, rich, seasoned, upgrade, withTroops, won } from '../fixtures/game';

const ok = <X>(r: Outcome<SaveDocument, X>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const code = (r: Outcome<SaveDocument>): string => (r.ok ? 'ok' : r.code);
const at = (level: number, over: Partial<SaveDocument> = {}): SaveDocument => fresh({ ruler: { xp: rulerXpAt(G, level), gifts: 1 }, ...over });
/** Two builders, and stores that can pay for both. */
const two = (): SaveDocument => rich(levels(at(10), { bahayHari: 3, kamalig: 2 }));
const H = 3_600_000;

describe('levels (SYS §1)', () => {
  it('need 80 × RL^1.5 XP and end at 30', () => {
    expect([1, 5, 10, 20, 29].map((l) => rulerXpToNext(G, l))).toEqual([80, 894, 2530, 7155, 12494]);
    expect([0, 79, 80, 1e9].map((xp) => rulerLevelAt(G, xp))).toEqual([1, 1, 2, 30]);
    for (const l of [2, 10, 30]) expect([rulerLevelAt(G, rulerXpAt(G, l) - 1), rulerLevelAt(G, rulerXpAt(G, l))]).toEqual([l - 1, l]);
  });
  it('add 0.5% to all production each, 15% at the end', () => {
    expect(Object.values(productionBonuses(G, at(12), T0)).map((x) => Number(x.toFixed(6)))).toEqual(Object.values(NO_BONUSES).map(() => 0.06));
    expect(productionBonuses(G, at(30), T0).palay).toBeCloseTo(0.15);
  });
  it('have a title for each step', () => { expect(RULER_TITLE).toHaveLength(G.ruler.titles.length); });
});

describe('XP', () => {
  it('comes from finished buildings, by their new level', () => {
    const s = ok(startUpgrade(G, rich(levels(fresh(), { bahayHari: 2 })), 'palayan', T0));
    expect(s.ruler.xp).toBe(0);
    expect(completeUpgrade(G, s, s.builder!).ruler.xp).toBe(20);
    expect(ok(cancelUpgrade(G, s)).ruler.xp).toBe(0);
  });
  it('comes from a first win, less from a repeat win, and not once the daily rewards are used', () => {
    const d = withTroops(levels(fresh(), {}, 5), army(150, 150));
    const o = { stage: 1, troops: army(150, 100), formation: 'hanay' as const };
    expect(ok(fightStage(G, d, o, T0)).ruler.xp).toBe(50);
    const again = { ...d, stageStars: won(1) };
    expect(ok(fightStage(G, again, o, T0)).ruler.xp).toBe(10);
    expect(ok(fightStage(G, { ...again, sweep: { ...d.sweep, bank: 0 } }, o, T0)).ruler.xp).toBe(0);
  });
  it('comes from claimed missions, summons and successful voyages', () => {
    const d = fresh({ missions: { list: [{ id: 'win', progress: 99, claimed: false }], chests: [], seed: 1 }, inventory: { ...fresh().inventory, panawagan: 4 } });
    expect(ok(claimMission(G, d, 'win')).ruler.xp).toBe(30);
    expect(ok(summonHeroes(G, d, 4)).ruler.xp).toBe(20);
    const harbor = { ...levels(fresh(), { bahayHari: 3, pantalan: 3 }), sea: { ...fresh().sea, ships: [{ id: 1, kind: 'balangay' as const, durability: 100, readyUtcMs: T0, voyage: null }], nextId: 2 } };
    const seen = new Set<string>();
    for (let seed = 1; seed < 40; seed++) {
      const r = welcomeShip(G, ok(setSail(G, { ...harbor, sea: { ...harbor.sea, seed } }, 1, 'coast', 'bagwis', T0)), 1, T0 + 99 * H);
      if (r.ok) seen.add(`${r.landing.success} ${r.state.ruler.xp}`);
    }
    expect([...seen].sort()).toEqual(['false 0', 'true 20']);
  });
});

describe('gifts', () => {
  it('are given once for each level, with a larger one at every fifth', () => {
    const r = takeRulerGifts(G, at(5));
    if (!r.ok) throw new Error(r.code);
    expect(r.granted).toEqual({ resources: { ginto: 800 }, items: { aralSmall: 9, panawagan: 3, husay: 5 } });
    expect(r.state.ruler).toEqual({ xp: rulerXpAt(G, 5), gifts: 5 });
    expect(code(takeRulerGifts(G, r.state))).toBe('NOT_READY');
    expect(code(takeRulerGifts(G, fresh()))).toBe('NOT_READY');
    expect(kingdomView(G, at(5)).ruler).toMatchObject({ level: 5, xp: 0, next: 894, gifts: 4, title: 1 });
  });
});

describe('the second builder', () => {
  it('comes at level 10', () => {
    const one = { ...two(), ruler: at(9).ruler };
    expect(code(startUpgrade(G, ok(startUpgrade(G, one, 'palayan', T0)), 'kahuyan', T0))).toBe('BUILDER_BUSY');
    const s = ok(startUpgrade(G, ok(startUpgrade(G, two(), 'palayan', T0)), 'kahuyan', T0));
    expect(buildOrders(s).map((o) => o.building)).toEqual(['palayan', 'kahuyan']);
    expect(code(startUpgrade(G, s, 'tahanan', T0))).toBe('BUILDER_BUSY');
    expect(parseSaveDocument(s, G)).toEqual(s);
    expect(kingdomView(G, s).builders).toEqual({ count: 2, free: 0 });
  });
  it('never works on the same building as the first', () => {
    const s = ok(startUpgrade(G, two(), 'palayan', T0));
    expect(code(startUpgrade(G, s, 'palayan', T0))).toBe('BUILDER_BUSY');
    expect(kingdomView(G, s).buildings.find((b) => b.id === 'kahuyan')?.next?.refusal).toBeNull();
  });
  it('finishes alone, in either order, and both are told after time away', () => {
    const s = ok(startUpgrade(G, ok(startUpgrade(G, levels(two(), { bahayHari: 2, kahuyan: 2, tahanan: 2 }), 'bahayHari', T0)), 'palayan', T0));
    const first = Math.min(...buildOrders(s).map((o) => o.endUtcMs));
    const half = settleKingdom(s, first, G, NO_BONUSES);
    expect(half.built).toEqual([{ building: 'palayan', level: 2 }]);
    expect([half.document.builder?.building, half.document.builder2]).toEqual(['bahayHari', null]);
    const all = settleKingdom(s, T0 + 9 * H, G, NO_BONUSES);
    expect(all.built.map((b) => b.building)).toEqual(['palayan', 'bahayHari']);
    expect(all.document).toMatchObject({ builder: null, builder2: null, ruler: { xp: s.ruler.xp + 20 + 30 } });
  });
  it('can be stopped without stopping the other, and helpers of the samahan join the older work', () => {
    const s = ok(startUpgrade(G, ok(startUpgrade(G, two(), 'palayan', T0)), 'kahuyan', T0 + 5));
    expect(ok(cancelUpgrade(G, s, 'palayan'))).toMatchObject({ builder: { building: 'kahuyan' }, builder2: null });
    expect(ok(cancelUpgrade(G, s, 'kahuyan'))).toMatchObject({ builder: { building: 'palayan' }, builder2: null });
    expect(code(cancelUpgrade(G, s, 'tahanan'))).toBe('NOTHING_TO_CANCEL');
    const helped = ok(helpBuild(G, s, T0, 1, T0 + 10));
    expect(helped.builder!.endUtcMs).toBeLessThan(s.builder!.endUtcMs);
    expect(helped.builder2).toEqual(s.builder2);
  });
});

describe('saves and news', () => {
  it('v40 gives older kingdoms XP for buildings, stages and summons', () => {
    const d = { ...levels(fresh(), { bahayHari: 3, palayan: 2 }, 1), stageStars: won(3, 1), summon: { ...fresh().summon, total: 3, called: ['agum' as const], fragments: 20 } };
    const { ruler: _r, builder2: _b, ...old } = d;
    const xp = 20 + 30 + 20 + 10 + (50 + 60) + 15;
    expect(parseSaveDocument(upgrade(old, 39), G)).toEqual({ ...d, ruler: { xp, gifts: 1 }, feats: { ...d.feats, wins: 2 } });
    expect(seasoned(d).ruler.xp).toBe(xp);
  });
  it('impossible values are refused', () => {
    const s = ok(startUpgrade(G, ok(startUpgrade(G, two(), 'palayan', T0)), 'kahuyan', T0));
    for (const bad of [{ ruler: undefined }, { ruler: { xp: -1, gifts: 1 } }, { ruler: { xp: 0, gifts: 2 } }, { ruler: { xp: 0, gifts: 0 } }, { ruler: { xp: 0, gifts: 1 } }, { builder: null }, { builder2: s.builder }])
      expect(() => parseSaveDocument({ ...s, ...bad }, G), JSON.stringify(bad).slice(0, 50)).toThrow();
  });
  it('the player hears about a new level', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    expect(s.upgrade('sanayan')).toMatchObject({ ok: true });
    expect(s.takeNotices().filter((n) => n.type === 'ruler')).toEqual([]);
    const near = addRulerXp(s.document, 79 - s.document.ruler.xp);
    await s.importSave(await (async () => { const t = h.make(); await t.start(); (t as unknown as { doc: SaveDocument }).doc = near; return t.exportSave(); })());
    expect(s.summon(1)).toMatchObject({ ok: true });
    expect(s.takeNotices()).toContainEqual({ type: 'ruler', level: 2 });
    expect(rulerLevel(G, s.document)).toBe(2);
    expect(s.takeRulerGifts()).toMatchObject({ ok: true, granted: { items: { aralSmall: 3 } } });
  });
});
