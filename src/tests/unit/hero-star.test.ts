import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { aralFor, commanderFor, promoteHero, useAral } from '../../core/index';
import { G, fresh, levels } from '../fixtures/game';

const d = fresh();
/** Every copy ever called: 16 of Alon gives one new hero and 150 Fragments. */
const calls = (n: number): SaveDocument => ({ ...d, summon: { ...d.summon, called: ['alon'], total: n, sinceDakila: 0, sinceAlamat: n, fragments: (n - 1) * 10 } });

describe('hero stars', () => {
  it('cost 10, 20, 40 and 80 Fragments and add 10% to every attribute each', () => {
    let s = calls(16);
    const one = commanderFor(G, s, 'bagwis').attributes;
    for (const [star, left] of [[2, 140], [3, 120], [4, 80], [5, 0]] as const) {
      const r = promoteHero(G, s, 'bagwis');
      if (!r.ok) throw new Error(r.code);
      s = r.state;
      expect([r.star, s.summon.fragments]).toEqual([star, left]);
      expect(commanderFor(G, s, 'bagwis').attributes.lakas).toBeCloseTo(one.lakas * (1 + 0.1 * (star - 1)), 9);
      expect(parseSaveDocument(s, G)).toEqual(s);
    }
    expect(promoteHero(G, s, 'bagwis')).toEqual({ ok: false, code: 'MAX_STAR' });
    expect(promoteHero(G, s, 'alon')).toEqual({ ok: false, code: 'NOT_ENOUGH_FRAGMENTS' });
    expect(promoteHero(G, s, 'kudarat')).toEqual({ ok: false, code: 'HERO_ABSENT' });
  });
  it('are refused in a save that never paid for them', () => {
    const s = calls(16);
    for (const heroStars of [{ ...s.heroStars, bagwis: 2 }, { ...s.heroStars, bagwis: 6 }, { ...s.heroStars, bagwis: 0 }, { bagwis: 1 }]) expect(() => parseSaveDocument({ ...s, heroStars }, G)).toThrow();
    expect(() => parseSaveDocument({ ...s, heroStars: { ...s.heroStars, kudarat: 2 }, summon: { ...s.summon, fragments: 140 } }, G)).toThrow();
  });
});
describe('Medium and Large Aral', () => {
  it('give 500 and 2,500 XP and none is used at the level limit', () => {
    const s = { ...levels(d, { bahayHari: 4 }), inventory: { ...d.inventory, aralMedium: 2, aralLarge: 5 } };
    const r = useAral(G, s, 'bagwis', 2, 'medium');
    if (!r.ok) throw new Error(r.code);
    expect([r.state.heroXp.bagwis, r.state.inventory.aralMedium, r.state.inventory.aralLarge]).toEqual([1000, 0, 5]);
    expect(useAral(G, r.state, 'bagwis', 1, 'medium')).toMatchObject({ code: 'NOT_ENOUGH_ARAL' });
    const most = aralFor(G, r.state, 'bagwis', 20, 'large');
    expect(useAral(G, { ...r.state, inventory: { ...r.state.inventory, aralLarge: 99 } }, 'bagwis', most + 1, 'large')).toMatchObject({ code: 'HERO_AT_CAP' });
    expect(useAral(G, s, 'bagwis', 1, 'huge' as never)).toMatchObject({ code: 'INVALID_AMOUNT' });
  });
});
