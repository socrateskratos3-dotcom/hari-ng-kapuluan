import { describe, expect, it } from 'vitest';
import { habagatDays, habagatWeek, openHabagat, setSail, buildShip, welcomeShip, closeHabagat, weeksToHabagat } from '../../core/index';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, sailQuote } from '../../application/view';
import { G, T0, fresh, levels, rich } from '../fixtures/game';

const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const reads = (d: SaveDocument): SaveDocument => parseSaveDocument(JSON.parse(JSON.stringify(d)), G);
/** Monday of the first festival week from now, plus some days. */
const on = (days: number): SaveDocument => {
  const s = levels(rich(fresh()), { pantalan: 3, bahayHari: 6 }, 6);
  let dayIndex = s.sweep.dayIndex;
  while (!(habagatWeek(G, { ...s, sweep: { ...s.sweep, dayIndex } }) && habagatDays(G, { ...s, sweep: { ...s.sweep, dayIndex } }) === 5)) dayIndex++;
  return { ...s, sweep: { ...s.sweep, dayIndex: dayIndex + days } };
};
const points = (s: SaveDocument, n: number): SaveDocument => ({ ...s, habagat: { week: Math.floor((s.sweep.dayIndex + 3) / 7), points: n, opened: [] } });

describe('Habagat Voyage (SYS §25)', () => {
  it('lasts five days, from Monday, every fourth week', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => habagatDays(G, on(d)))).toEqual([5, 4, 3, 2, 1, 0, 0]);
    expect([-1, 0, 6, 7, 28].map((d) => habagatWeek(G, on(d)))).toEqual([false, true, true, false, true]);
    expect([weeksToHabagat(G, on(7)), weeksToHabagat(G, on(14)), weeksToHabagat(G, on(-1))]).toEqual([3, 2, 1]);
    // Never in the week of the harvest festival.
    expect(Array.from({ length: 28 }, (_, d) => kingdomView(G, on(d))).some((v) => v.habagat.open && v.festival.open)).toBe(false);
  });
  it('ships that leave with the wind have 10% more chance, and bring points when they come home', () => {
    const [good, late] = [on(0), on(5)];
    const chance = (s: SaveDocument): number => sailQuote(G, must(buildShip(G, s, 'balangay', T0)).state, 1, 'coast', 'bagwis').chance;
    expect(chance(good) - chance(late)).toBeCloseTo(0.1, 9);
    for (const [s, feast] of [[good, true], [late, false]] as const) {
      const built = must(buildShip(G, s, 'balangay', T0)).state;
      const id = built.sea.ships[0]!.id;
      const away = reads(must(setSail(G, built, id, 'coast', 'bagwis', T0 + 100 * 3_600_000)).state);
      expect(away.sea.ships[0]!.voyage!.feast).toBe(feast ? true : undefined);
      const home = must(welcomeShip(G, away, id, T0 + 200 * 3_600_000));
      const got = feast ? home.landing.success ? 10 : 4 : 0;
      expect([home.landing.points, home.state.habagat?.points ?? 0]).toEqual([got, got]);
      reads(home.state);
    }
  });
  it('opens each chest once; the flag flies at once and is given only one time', () => {
    const s = points(on(2), 120);
    expect(openHabagat(G, s, 3).ok).toBe(false);
    const a = must(openHabagat(G, s, 0));
    expect([a.gift.fragments, a.state.summon.fragments - s.summon.fragments, a.state.sea.fragments - s.sea.fragments]).toEqual([5, 5, 5]);
    expect(openHabagat(G, a.state, 0).ok).toBe(false);
    const b = must(openHabagat(G, a.state, 2));
    expect([b.gift.flag, b.state.looks]).toEqual([true, { owned: ['flagHabagat'], on: ['flagHabagat'] }]);
    reads(b.state);
    const again = must(openHabagat(G, { ...points(on(30), 120), looks: b.state.looks! }, 2));
    expect([again.gift.flag, again.gift.granted.items.perlas]).toEqual([false, 30]);
  });
  it('gives forgotten chests after the week, and refuses made-up points', () => {
    const s = points(on(4), 60);
    expect(closeHabagat(G, s).owed).toBeNull();
    const after = closeHabagat(G, { ...s, sweep: { ...s.sweep, dayIndex: s.sweep.dayIndex + 7 } });
    expect([after.owed?.items.perlas, after.state.summon.fragments - s.summon.fragments, 'habagat' in after.state]).toEqual([20, 5, false]);
    for (const h of [{ week: 0, points: 5, opened: [] }, { ...s.habagat!, points: -1 }, { ...s.habagat!, opened: [2] }, { ...s.habagat!, opened: [0, 0] }]) expect(() => reads({ ...s, habagat: h })).toThrow();
  });
});
