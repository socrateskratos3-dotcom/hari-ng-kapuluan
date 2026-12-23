import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { closeContest, contestIn, contestNow, countContest, countGift, kingdomPower, lastingPower, openContestChest, placePrize, takeContestPrize, trackPower, useAral, weekOf, type ContestState } from '../../core/index';
import type { ContestId } from '../../content/game/contest';
import { CONTEST, SOURCE } from '../../ui/contest-text';
import { G, army, fresh, levels, rich, withTroops } from '../fixtures/game';

const R = G.contest;
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const reads = (d: SaveDocument): SaveDocument => parseSaveDocument(JSON.parse(JSON.stringify(d)), G);
/** A kingdom on the Monday of a week with this contest. */
const during = (id: ContestId, more = 0): SaveDocument => {
  const d = rich(levels(fresh(), { bahayHari: 4, tahanan: 4, kamalig: 4 }, 4));
  let week = weekOf(d.sweep.dayIndex) + 1;
  while (contestIn(G, week) !== id) week++;
  return { ...d, sweep: { ...d.sweep, dayIndex: (week + more) * 7 - 3 } };
};
const later = (d: SaveDocument, weeks = 1): SaveDocument => ({ ...d, sweep: { ...d.sweep, dayIndex: d.sweep.dayIndex + 7 * weeks } });
const withPoints = (d: SaveDocument, points: number, more: Partial<ContestState> = {}): SaveDocument => ({ ...d, contest: { ...contestNow(d), points, ...more } });

describe('the weekly contests', () => {
  it('take turns, one for each week', () => {
    const six = Array.from({ length: 6 }, (_, i) => contestIn(G, 3000 + i));
    expect(new Set(six).size).toBe(6);
    expect(contestIn(G, 3006)).toBe(six[0]);
    const v = kingdomView(G, during('lakas')).contest;
    expect([v.id, v.daysLeft, v.next.length]).toEqual(['lakas', 7, 5]);
    expect(v.next[0]).toBe(contestIn(G, v.week + 1));
  });
  it('count only what the week is about, from the level that opens them', () => {
    const d = during('digma');
    expect(countContest(G, d, 'win', 2).contest).toMatchObject({ points: 20, opened: [] });
    expect(countContest(G, d, 'hatol', 1)).toBe(d);
    const small = { ...d, economy: { ...d.economy, buildings: { ...d.economy.buildings, bahayHari: 1 } } } as SaveDocument;
    expect(countContest(G, small, 'win', 2)).toBe(small);
    expect(countGift(G, during('puso')).contest?.points).toBe(10);
    const s = during('aral');
    expect(must(useAral(G, { ...s, inventory: { ...s.inventory, aralMedium: 1 } }, 'bagwis', 1, 'medium')).state.contest?.points).toBe(50);
  });
  it('of power add up every rise of what lasts, and new troops', () => {
    const d = trackPower(G, withTroops(during('lakas'), army(50)));
    expect(d.contest).toMatchObject({ points: 0, base: lastingPower(G, d) });
    const won = trackPower(G, withTroops({ ...d, stageStars: d.stageStars.map((_, i) => (i === 0 ? 1 : 0)) }, army(0)));
    const gain = lastingPower(G, won) - lastingPower(G, d);
    expect(gain).toBeGreaterThanOrEqual(R.power.stage); // and the heroes who join after it
    expect(won.contest!.points).toBe(gain); // the soldiers it cost take nothing away
    expect(countContest(G, won, 'train', 30).contest!.points).toBe(gain + 30);
    const less = trackPower(G, { ...won, weapons: { ...won.weapons, bagwis: 0 }, stageStars: d.stageStars });
    expect(less.contest!.points).toBe(won.contest!.points);
    expect(trackPower(G, won)).toBe(won);
    const other = during('digma');
    expect(trackPower(G, other)).toBe(other);
  });
  it('grow with everything that makes a kingdom stronger', () => {
    const d = withTroops(during('lakas'), army(50));
    const p = kingdomPower(G, d);
    for (const more of [
      withTroops(d, army(51)), { ...d, stageStars: d.stageStars.map((_, i) => (i === 0 ? 1 : 0)) }, { ...d, heroXp: { ...d.heroXp, bagwis: 5000 } }, { ...d, heroStars: { ...d.heroStars, bagwis: 2 } },
      { ...d, weapons: { ...d.weapons, bagwis: 1 } }, { ...d, heroSkills: { ...d.heroSkills, bagwis: { ...d.heroSkills.bagwis, active: 2 } } }, { ...d, economy: { ...d.economy, buildings: { ...d.economy.buildings, palayan: 4 } } },
    ] as SaveDocument[]) expect(kingdomPower(G, more)).toBeGreaterThan(p);
  });
});

describe('chests and prizes', () => {
  it('open once each, when their points are reached', () => {
    const d = withPoints(during('digma'), R.all.digma.goals[1]);
    expect(kingdomView(G, d).contest).toMatchObject({ ready: 2 });
    const one = must(openContestChest(G, d, 1)).state;
    expect(one.inventory.aralMedium).toBe(d.inventory.aralMedium + 1);
    expect(openContestChest(G, one, 1)).toMatchObject({ code: 'NOT_READY' });
    expect(openContestChest(G, one, 2)).toMatchObject({ code: 'NOT_READY' });
    expect(reads(one).contest).toEqual(one.contest);
  });
  it('that were forgotten are given when the week is over', () => {
    const d = later(must(openContestChest(G, withPoints(during('digma'), R.all.digma.goals[2]), 0)).state);
    const r = closeContest(G, d);
    expect(r.owed?.items).toMatchObject({ aralMedium: 1, husay: 2 });
    expect(r.state.contest).toMatchObject({ points: 0, opened: [], base: null, week: weekOf(d.sweep.dayIndex) });
    expect(closeContest(G, r.state).owed).toBeNull();
  });
  it('for a place are taken once, only for a finished week', () => {
    const d = withPoints(later(during('digma')), 5);
    const w = d.contest!.week;
    expect(takeContestPrize(G, d, w, 1)).toMatchObject({ code: 'NOT_READY' });
    expect(takeContestPrize(G, d, w - 1, 0)).toMatchObject({ code: 'NOT_READY' });
    const r = must(takeContestPrize(G, d, w - 1, 2));
    expect(r.granted.items.perlas).toBe(60);
    expect(r.state.contest).toMatchObject({ prized: w - 1, points: 5 });
    expect(takeContestPrize(G, r.state, w - 1, 1)).toMatchObject({ code: 'NOT_READY' });
    expect(closeContest(G, later(r.state)).state.contest!.prized).toBe(w - 1);
    expect([1, 3, 4, 50, 51, 999].map((p) => R.prizes.findIndex((x) => x.reward === placePrize(G, p)))).toEqual([0, 1, 2, 3, 4, 4]);
  });
  it('are checked in saves', () => {
    const d = withPoints(during('digma'), 100);
    for (const bad of [{ points: -1 }, { points: 1.5 }, { opened: [4] }, { opened: [0, 0] }, { opened: [9] }, { prized: d.contest!.week }, { base: 'x' }]) expect(() => reads({ ...d, contest: { ...d.contest!, ...bad } } as SaveDocument)).toThrow();
    expect(reads(fresh()).contest).toBeUndefined();
  });
});

it('has the same order, limits and weeks in the database, and words for everything', () => {
  const sql = readFileSync(new URL('../../../supabase/contest.sql', import.meta.url), 'utf8');
  expect(JSON.parse(`[${/limits constant int\[\] := array\[([\d,]+)\]/.exec(sql)?.[1]}]`)).toEqual(R.order.map((id) => R.all[id].limit));
  expect(Object.keys(CONTEST).sort()).toEqual([...R.order].sort());
  for (const id of R.order) {
    for (const what of Object.keys(R.all[id].points)) expect(SOURCE[what as keyof typeof SOURCE]).toBeDefined();
    expect([...R.all[id].goals].sort((a, b) => a - b)).toEqual(R.all[id].goals);
    expect(R.all[id].goals.at(-1)).toBeLessThan(R.all[id].limit);
  }
});
