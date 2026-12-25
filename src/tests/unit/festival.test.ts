import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { kingdomView } from '../../application/view';
import type { AniGoodId } from '../../content/game/festival';
import { NEW_FESTIVAL, buyWithMarks, closeFestival, countGift, countGrain, countHatol, dayIndexAt, festivalOpen, hangBanner, proclaim, productionBonuses, refreshDay, sendGift, weekOf } from '../../core/index';
import { G, T0, fresh, rich } from '../fixtures/game';

const DAY = 86_400_000;
const F = G.festival;
const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code ?? '');
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
/** The Monday that begins a festival. */
const base = rich(fresh());
let monday = base.sweep.dayIndex;
while (weekOf(monday) % F.everyWeeks !== F.offset || weekOf(monday - 1) === weekOf(monday)) monday++;
const on = (day = 0, marks = 0): SaveDocument => ({ ...base, sweep: { ...base.sweep, dayIndex: monday + day }, festival: marks ? { ...NEW_FESTIVAL, week: weekOf(monday), marks, earned: marks } : NEW_FESTIVAL });

describe('Pista ng Ani', () => {
  it('fills one week in four, and 21 December 2026 begins one', () => {
    expect(Array.from({ length: 28 }, (_, i) => festivalOpen(G, on(i))).filter(Boolean)).toHaveLength(7);
    expect([-1, 0, 6, 7].map((i) => festivalOpen(G, on(i)))).toEqual([false, true, true, false]);
    const xmas = dayIndexAt(G, base.sweep.anchorOffsetMin, Date.UTC(2026, 11, 21, 6));
    expect([festivalOpen(G, { ...base, sweep: { ...base.sweep, dayIndex: xmas } }), weekOf(xmas) === weekOf(xmas - 1)]).toEqual([true, false]);
  });
  it('gives marks for Palay up to a daily limit, for Hatol and for gifts, and only while it is open', () => {
    let d = countGrain(G, on(), 250);
    expect([d.festival.marks, d.festival.grain]).toEqual([2, 250]);
    d = countGrain(G, d, 60);
    expect(d.festival.marks).toBe(3);
    d = countGrain(G, d, 1e6);
    expect(d.festival.marks).toBe(40);
    d = countGrain(G, { ...d, sweep: { ...d.sweep, dayIndex: monday + 1 } }, 100);
    expect(countGift(G, countHatol(G, d)).festival).toMatchObject({ marks: 61, earned: 61 });
    expect(countGift(G, countHatol(G, countGrain(G, on(7), 900))).festival).toEqual(NEW_FESTIVAL);
  });
  it('counts the harvest when the kingdom settles, and one gift a day to each people', () => {
    const r = settleKingdom({ ...on(), lastSavedUtcMs: T0 }, T0 + 4 * 3_600_000, G, productionBonuses(G, on(), T0));
    expect(r.document.festival.marks).toBe(Math.min(40, Math.floor(r.document.festival.grain / 100)));
    expect(r.document.festival.grain).toBeGreaterThan(0);
    const d = { ...on(), stageStars: base.stageStars.map(() => 3), economy: { ...base.economy, buildings: { ...base.economy.buildings, bahayHari: 7 } } };
    const f = kingdomView(G, d).neighbors.list[0]!.id;
    const once = must(sendGift(G, d, f, 1)).state;
    expect([once.festival.marks, must(sendGift(G, once, f, 1)).state.festival.marks]).toEqual([10, 10]);
  });
  it('the decree needs enough marks earned and adds 25% Palay until the end', () => {
    expect([code(proclaim(G, on(0, F.decreeAt - 1))), code(proclaim(G, on(7, 0)))]).toEqual(['NOT_READY', 'FESTIVAL_CLOSED']);
    const d = must(proclaim(G, on(0, F.decreeAt))).state;
    expect(productionBonuses(G, d, T0).palay - productionBonuses(G, on(), T0).palay).toBeCloseTo(0.25);
    expect(code(proclaim(G, d))).toBe('NOT_READY');
    expect(productionBonuses(G, { ...d, sweep: { ...d.sweep, dayIndex: monday + 7 } }, T0).palay).toBe(productionBonuses(G, on(), T0).palay);
  });
  it('sells what its market lists, up to each limit, and never a hero', () => {
    let d = on(0, 1000);
    for (let i = 0; i < 5; i++) d = must(buyWithMarks(G, d, 'panawagan')).state;
    expect([d.festival.marks, d.inventory.panawagan - base.inventory.panawagan, code(buyWithMarks(G, d, 'panawagan'))]).toEqual([800, 5, 'SOLD_OUT']);
    d = must(buyWithMarks(G, d, 'banner')).state;
    expect([d.banner, code(buyWithMarks(G, d, 'banner'))]).toEqual([{ owned: true, hung: true }, 'SOLD_OUT']);
    expect(must(hangBanner(G, d, false)).state.banner.hung).toBe(false);
    expect(parseSaveDocument(d, G)).toBeTruthy();
    expect(code(buyWithMarks(G, on(0, 19), 'aralMedium'))).toBe('NOT_ENOUGH_MARKS');
    expect(code(buyWithMarks(G, on(0, 900), 'constructor' as AniGoodId))).toBe('FESTIVAL_CLOSED');
    expect(code(hangBanner(G, on(), true))).toBe('NOT_READY');
  });
  it('turns the marks left into Ginto when it ends', () => {
    const d = { ...on(6, 70), economy: { ...base.economy, resources: { ...base.economy.resources, ginto: 10 } } };
    expect(closeFestival(G, d)).toEqual({ state: d, owed: null });
    const after = refreshDay(G, { ...d, sweep: { ...d.sweep } }, d.lastSavedUtcMs + (monday + 7 - base.sweep.dayIndex) * DAY, 1).state;
    expect([after.economy.resources.ginto, after.festival]).toEqual([80, NEW_FESTIVAL]);
  });
  it('refuses saves with marks nobody earned', () => {
    const bad = (festival: Partial<SaveDocument['festival']>, over: Partial<SaveDocument> = {}) => expect(() => parseSaveDocument({ ...on(0, 60), ...over, festival: { ...on(0, 60).festival, ...festival } }, G)).toThrow();
    bad({ marks: 61 }); bad({ earned: 20, marks: 20, decree: true }); bad({ bought: { panawagan: 6 } }); bad({}, { banner: { owned: false, hung: true } });
  });
});
