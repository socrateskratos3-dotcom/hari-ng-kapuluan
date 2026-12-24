import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, suggestedArmy, trainQuote } from '../../application/view';
import type { TroopCounts } from '../../content/battle/types';
import { NO_BONUSES, completeTraining, fightStage, playerSide, quality, rankCount, rankShare, recoverWounded, simulate, startTraining, strongest, trainingCost, trainingTimeMs, troopTotal, type Outcome, type Ranks } from '../../core/index';
import { G, T0, army, fresh, levels, rich, upgrade, withTroops, won, seasoned } from '../fixtures/game';

const must = <X>(r: Outcome<SaveDocument, X>): { state: SaveDocument } & X => { if (!r.ok) throw new Error(r.code); return r; };
const ranked = (d: SaveDocument, a: TroopCounts, ranks: Ranks): SaveDocument => ({ ...withTroops(d, a), army: { available: a, ranks, wounded: [] } });
const base = (sanayan = 7): SaveDocument => ({ ...rich(levels(fresh(), { bahayHari: 7, kamalig: 5 }, sanayan)), stageStars: won(3, 3, 3, 3) });
const valid = (d: SaveDocument): void => expect(parseSaveDocument(d, G)).toEqual(d);
const mixed = (): SaveDocument => ranked(base(), army(50, 100), [army(0, 30), army(10, 20)]);

describe('training by rank (SYS §14)', () => {
  it('costs x2 and x3.5, and takes x1.5 and x2 as long', () => {
    expect(trainingCost(G, army(0, 10), 2)).toEqual({ palay: 120, bakal: 60, ginto: 20 });
    expect(trainingCost(G, army(0, 10), 3)).toEqual({ palay: 210, bakal: 105, ginto: 35 });
    expect(trainingCost(G, army(0, 1), 3)).toEqual({ palay: 21, bakal: 11, ginto: 4 });
    expect([1, 2, 3].map((r) => trainingTimeMs(G, army(10), 1, 0, r as 1 | 2 | 3))).toEqual([60_000, 90_000, 120_000]);
  });
  it('opens at Sanayan 4 and 7', () => {
    expect(startTraining(G, base(3), army(1), T0, 2)).toEqual({ ok: false, code: 'NEEDS_BUILDING', building: 'sanayan', amount: 4 });
    expect(startTraining(G, base(6), army(1), T0, 3)).toEqual({ ok: false, code: 'NEEDS_BUILDING', building: 'sanayan', amount: 7 });
    const s = must(startTraining(G, base(4), army(5), T0, 2)).state;
    valid(s);
    expect(completeTraining(s).army).toMatchObject({ available: army(5), ranks: [army(5), army()] });
    expect(startTraining(G, base(), 'firstMuster', T0, 2)).toMatchObject({ code: 'INVALID_AMOUNT' });
    expect(kingdomView(G, base(4)).army.ranks.map((x) => x.open)).toEqual([true, true, false]);
  });
  it('trains troops again for only the difference, away from the army until done', () => {
    const d = mixed();
    expect(trainingCost(G, army(0, 10), 2, 1)).toEqual({ palay: 60, bakal: 30, ginto: 10 });
    const s = must(startTraining(G, d, army(0, 50), T0, 3, 1)).state;
    expect(s.army).toMatchObject({ available: army(50, 50), ranks: d.army.ranks });
    expect(s.economy.troops).toBe(100);
    valid(s);
    const done = completeTraining(s);
    expect(rankCount(done.army.available, done.army.ranks, 'talim')).toEqual([0, 30, 70]);
    expect(done.economy.troops).toBe(150);
    valid(done);
    expect(startTraining(G, d, army(0, 51), T0, 2, 1)).toMatchObject({ code: 'NOT_ENOUGH_TROOPS' });
    expect(startTraining(G, d, army(0, 1), T0, 2, 2)).toMatchObject({ code: 'INVALID_AMOUNT' });
    const later = settleKingdom(s, T0 + 86_400_000, G, NO_BONUSES).document;
    expect(later.army.ranks[1].talim).toBe(70);
  });
  it('costs the same in steps as at once', () => {
    const add = (...c: ReturnType<typeof trainingCost>[]): number => c.reduce((n, x) => n + (x.palay ?? 0), 0);
    expect(add(trainingCost(G, army(10)), trainingCost(G, army(10), 2, 1), trainingCost(G, army(10), 3, 2))).toBe(trainingCost(G, army(10), 3).palay);
  });
  it('quotes never promise more than can be paid or trained again', () => {
    for (const [rank, from] of [[1, 0], [2, 0], [3, 0], [2, 1], [3, 1], [3, 2]] as const) {
      const d = { ...mixed(), economy: { ...mixed().economy, resources: { palay: 333.7, kahoy: 99.9, bakal: 201.4, ginto: 77.2, dangal: 0 } } };
      const { max } = trainQuote(G, d, 'talim', 0, rank, from);
      expect(trainQuote(G, d, 'talim', max, rank, from)).toMatchObject({ missing: null, refusal: null });
      expect(startTraining(G, d, army(0, max), T0, rank, from).ok).toBe(true);
      expect(startTraining(G, d, army(0, max + 1), T0, rank, from).ok).toBe(false);
    }
  });
});

describe('ranks in battle', () => {
  it('the highest march first, and a mixed group fights at its average', () => {
    expect(strongest([army(0, 30), army(10, 20)], army(5, 60))).toEqual([army(0, 30), army(5, 20)]);
    expect(quality(G, army(0, 100), [army(0, 30), army(0, 20)]).talim).toBeCloseTo((50 + 48 + 50) / 100, 9);
    const side = playerSide(G, mixed(), { stage: 4, troops: army(10, 20), formation: 'hanay' }, T0);
    expect(side.quality).toMatchObject({ bantay: 2.5, talim: 2.5, mamamana: 1 });
  });
  it('rank 1 fights exactly as before', () => {
    const o = { stage: 4, troops: army(60, 60), formation: 'hanay' as const };
    const { quality: _q, ...plain } = playerSide(G, withTroops(base(), army(60, 60)), o, T0);
    const { events: _a, ...a } = simulate(G.battle, { stage: 4, player: playerSide(G, withTroops(base(), army(60, 60)), o, T0) }, 5);
    const { events: _b, ...b } = simulate(G.battle, { stage: 4, player: plain }, 5);
    expect(a).toEqual(b);
  });
  it('40 troops of rank 3 do better than 80 of rank 1', () => {
    const hp = (n: number, rank: 1 | 3): number => {
      const d = ranked(base(), army(0, n), rank === 3 ? [army(), army(0, n)] : [army(), army()]);
      return simulate(G.battle, { stage: 1, player: playerSide(G, d, { stage: 1, troops: army(0, n), formation: 'hanay' }, T0) }, 3).player.hpPct;
    };
    expect(hp(40, 3)).toBeGreaterThan(hp(80, 1));
  });
  it('losses fall on every rank by its numbers, and the wounded come back with theirs', () => {
    expect(rankShare(army(0, 10), army(0, 100), [army(0, 30), army(0, 20)])).toEqual([army(0, 3), army(0, 2)]);
    let hurt = 0;
    for (let seed = 0; seed < 60; seed++) {
      const d = { ...mixed(), battleSeed: seed * 977 };
      const { state, report } = must(fightStage(G, d, { stage: 4, troops: army(50, 100), formation: 'hanay' }, T0));
      valid(state);
      for (const t of ['bantay', 'talim'] as const) {
        const now = rankCount(state.army.available, state.army.ranks, t);
        const was = rankCount(d.army.available, d.army.ranks, t);
        const resting = state.army.wounded.map((w) => rankCount(w.troops, w.ranks, t));
        now.forEach((x, i) => { expect(x).toBeGreaterThanOrEqual(0); expect(x + resting.reduce((n, w) => n + w[i]!, 0)).toBeLessThanOrEqual(was[i]!); });
        expect(resting.flat().every((x) => x >= 0)).toBe(true);
      }
      const healed = recoverWounded(state, T0 + 3_600_000).state;
      valid(healed);
      expect(troopTotal(healed.army.available)).toBe(150 - troopTotal(report.own.dead));
      hurt += troopTotal(report.own.wounded);
    }
    expect(hurt).toBeGreaterThan(0);
  });
  it('are chosen first when the army is filled', () => {
    const v = kingdomView(G, mixed()).army;
    expect(v.byRank.talim).toEqual([50, 30, 20]);
    expect(suggestedArmy(v.byRank, 60)).toEqual(army(10, 50));
    expect(suggestedArmy(v.byRank, 500)).toEqual(army(50, 100));
  });
});

describe('ranks in saves', () => {
  it('older troops become rank 1, wherever they are', () => {
    const d: SaveDocument = { ...withTroops(base(), army(10)), training: { troops: army(5), rank: 1, from: 0, startUtcMs: T0, endUtcMs: T0 + 9 } };
    const full = { ...d, army: { ...d.army, wounded: [{ troops: army(2), ranks: d.army.ranks, readyUtcMs: T0 + 5 }] }, economy: { ...d.economy, troops: 12 } };
    const old = { ...full, training: { troops: army(5), startUtcMs: T0, endUtcMs: T0 + 9 }, army: { available: army(10), wounded: [{ troops: army(2), readyUtcMs: T0 + 5 }] } };
    expect(parseSaveDocument(upgrade(old, 21), G)).toEqual(seasoned(full));
  });
  it('refuses impossible ranks', () => {
    const d = mixed();
    const bad = (a: object): void => expect(() => parseSaveDocument({ ...d, army: { ...d.army, ...a } }, G)).toThrow();
    bad({ ranks: undefined }); bad({ ranks: [army(0, 90), army(0, 20)] }); bad({ ranks: [army(-1), army()] }); bad({ ranks: [army()] });
    for (const training of [{ rank: 4, from: 0 }, { rank: 2, from: 2 }, { rank: 1 }]) expect(() => parseSaveDocument({ ...d, training: { troops: army(1), startUtcMs: T0, endUtcMs: T0 + 1, ...training } }, G)).toThrow();
  });
});
