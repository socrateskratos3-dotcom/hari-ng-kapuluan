import { describe, expect, it } from 'vitest';
import {
  consumptionPerHour, dangalCap, offlineCapMs, populationCap,
  productionPerHour, starvationCombatModifier, storageCap, trySpend,
} from '../../core/index';
import { H, NO_BONUSES, baseState, rules } from '../fixtures/economy';

describe('production (SYS §6)', () => {
  it('level 1 base rates', () => {
    const s = baseState({ buildings: { minahan: 1, pantalan: 1, bulwagan: 1 } });
    const p = productionPerHour(rules, { ...s, population: 0.0001 }, NO_BONUSES);
    expect(p.palay).toBeCloseTo(90, 9);
    expect(p.kahoy).toBeCloseTo(70, 9);
    expect(p.bakal).toBeCloseTo(40, 9);
    expect(p.ginto).toBeCloseTo(30, 3);
    expect(p.dangal).toBeCloseTo(2, 9);
  });
  it('level 10 matches the SYS table within rounding', () => {
    const s = baseState({ buildings: { palayan: 10, kahuyan: 10, minahan: 10, pantalan: 10, bulwagan: 10 } });
    const p = productionPerHour(rules, { ...s, population: 0.0001 }, NO_BONUSES);
    expect(Math.round(p.palay)).toBe(399);
    expect(Math.round(p.kahoy)).toBe(310);
    expect(Math.round(p.bakal)).toBe(177);
    expect(Math.round(p.ginto)).toBe(133);
    expect(p.dangal).toBeCloseTo(8.9, 1);
  });
  it('unbuilt buildings produce nothing; Tahanan tax is 0.08 x Pop Ginto/h', () => {
    const p = productionPerHour(rules, baseState({ population: 100 }), NO_BONUSES);
    expect(p.bakal).toBe(0);
    expect(p.dangal).toBe(0);
    expect(p.ginto).toBeCloseTo(8, 9);
  });
  it('additive bonuses are capped at +100% (SYS §6)', () => {
    const p = productionPerHour(rules, baseState(), { ...NO_BONUSES, palay: 5 });
    expect(p.palay).toBeCloseTo(180, 9);
    expect(productionPerHour(rules, baseState(), { ...NO_BONUSES, palay: 0.25 }).palay).toBeCloseTo(112.5, 9);
  });
});

describe('caps and rates', () => {
  it('population cap L1 = 130 and L5 ~ 267 (SYS §7)', () => {
    expect(populationCap(rules, baseState())).toBeCloseTo(130, 9);
    const l5 = populationCap(rules, baseState({ buildings: { bahayHari: 5, tahanan: 5 } }));
    expect(Math.round(l5)).toBe(267);
  });
  it('storage cap follows the formula; Kamalig L0 cap is the approved 1,500', () => {
    expect(storageCap(rules, 0)).toBe(1500);
    expect(storageCap(rules, 1)).toBeCloseTo(2500, 9);
    expect(storageCap(rules, 10)).toBeCloseTo(1500 + 1000 * 1.35 ** 9, 6);
  });
  it('Dangal cap and offline cap', () => {
    expect(dangalCap(rules, 0)).toBe(300);
    expect(dangalCap(rules, 4)).toBe(500);
    expect(offlineCapMs(rules, 0)).toBe(8 * H);
    expect(offlineCapMs(rules, 10)).toBe(13 * H);
  });
  it('food = 0.2 x Pop + 0.25 x troops', () => {
    expect(consumptionPerHour(rules, baseState({ population: 267, troops: 400 }))).toBeCloseTo(153.4, 9);
  });
  it('starvation combat modifier is a single 0.9 (never 0.81)', () => {
    expect(starvationCombatModifier(rules, baseState({ starving: true }))).toBe(0.9);
    expect(starvationCombatModifier(rules, baseState({ starving: false }))).toBe(1);
  });
  it('trySpend is atomic', () => {
    const s = baseState();
    expect(trySpend(s, { palay: 100, kahoy: 999 })).toBeUndefined();
    expect(s.resources.palay).toBe(500);
    expect(trySpend(s, { palay: 100, kahoy: 50 })?.resources).toMatchObject({ palay: 400, kahoy: 250 });
  });
});
