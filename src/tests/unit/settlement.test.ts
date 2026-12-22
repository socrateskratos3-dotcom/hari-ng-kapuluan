import { describe, expect, it } from 'vitest';
import { createInitialEconomyState, settle, type EconomyState } from '../../core/index';
import { H, MIN, NO_BONUSES, baseState, rules } from '../fixtures/economy';

const run = (state: EconomyState, elapsedMs: number, creditedMs = elapsedMs, remainderMs = 0) =>
  settle({ state, rules, bonuses: NO_BONUSES, remainderMs, elapsedMs, creditedMs });
const starvingState = () => baseState({ resources: { palay: 0 }, troops: 1000 });

describe('5-minute steps and remainder carry (Decision 14 §13.1 A)', () => {
  it('one hour is 12 steps with no remainder', () => {
    const r = run(baseState(), H);
    expect(r.economySteps).toBe(12);
    expect(r.remainderMs).toBe(0);
  });
  it('7 minutes is 1 step with 2 minutes carried', () => {
    const r = run(baseState(), 7 * MIN);
    expect(r.economySteps).toBe(1);
    expect(r.remainderMs).toBe(2 * MIN);
  });
  it('under one step changes nothing but the remainder', () => {
    const s = baseState();
    const r = run(s, 4 * MIN + 59_000);
    expect(r.state).toEqual(s);
    expect(r.remainderMs).toBe(4 * MIN + 59_000);
  });
  it('results are identical for any session split (exact equality)', () => {
    for (const start of [baseState({ troops: 100 }), starvingState()]) {
      const whole = run(start, 10 * H);
      for (const parts of [[3 * H, 7 * H], [1, 10 * H - 1], [7 * MIN, 123_456, 10 * H - 7 * MIN - 123_456], [4 * MIN, 4 * MIN, 4 * MIN, 10 * H - 12 * MIN]]) {
        let s = start; let rem = 0;
        for (const ms of parts) { const r = run(s, ms, ms, rem); s = r.state; rem = r.remainderMs; }
        expect(s).toEqual(whole.state);
        expect(rem).toBe(whole.remainderMs);
      }
    }
  });
  it('is deterministic', () => {
    expect(run(starvingState(), 6 * H)).toEqual(run(starvingState(), 6 * H));
  });
});

describe('production before consumption (Decision 14 §13.1 B)', () => {
  it('production equal to consumption from Palay 0 does not starve (net order)', () => {
    // p = 90; c = 0.2 x 100 + 0.25 x 280 = 90
    const s = baseState({ resources: { palay: 0 }, troops: 280 });
    const r = run(s, 10 * H);
    expect(r.state.starving).toBe(false);
    expect(r.state.resources.palay).toBe(0);
    expect(r.state.population).toBe(100);
  });
  it('Palay never goes below zero and surplus accumulates', () => {
    const r = run(baseState({ troops: 0, population: 130 }), 2 * H); // at cap: constant food 26/h
    expect(r.state.resources.palay).toBeCloseTo(500 + 2 * (90 - 26), 6);
  });
});

describe('starvation and population (Decision 14 §13.1 B-E)', () => {
  it('declines compounded 0.95^hours, split-invariant, while starving', () => {
    const r = run(starvingState(), H);
    expect(r.state.starving).toBe(true);
    expect(r.state.population).toBeCloseTo(95, 9);
    expect(run(starvingState(), 2 * H).state.population).toBeCloseTo(90.25, 9);
  });
  it('floors at 50 and never below', () => {
    expect(run(starvingState(), 100 * H).state.population).toBe(50);
  });
  it('growth is blocked while Palay is 0', () => {
    const s = baseState({ resources: { palay: 0 }, troops: 280, population: 100 });
    expect(run(s, 5 * H).state.population).toBe(100);
  });
  it('growth is max(1, 3% Pop)/h and clamped to the cap', () => {
    const one = run(baseState({ population: 100 }), 5 * MIN).state.population;
    expect(one).toBeCloseTo(100 + 3 / 12, 9);
    expect(run(baseState({ population: 129.99 }), H).state.population).toBe(130);
  });
  it('above-cap population is never removed and does not grow', () => {
    expect(run(baseState({ population: 140 }), 5 * H).state.population).toBe(140);
  });
  it('starvation ends as soon as Palay is positive (recovery)', () => {
    // Palayan 5 produces ~174.7/h vs c = 0.2x100+0 = 20 -> Palay positive immediately
    const s = baseState({ resources: { palay: 0 }, buildings: { palayan: 5 } });
    const r = run(s, 10 * MIN);
    expect(r.state.starving).toBe(false);
    expect(r.state.resources.palay).toBeGreaterThan(0);
  });
});

describe('credited window and storage (Decisions 12, 14)', () => {
  it('after the credited window production and consumption pause; no more starvation accrues', () => {
    const w = run(starvingState(), 10 * H, 10 * H);
    const away = run(starvingState(), 24 * H, 10 * H);
    expect(away.state.population).toBe(w.state.population);
    expect(away.state.resources).toEqual(w.state.resources);
    expect(away.state.starving).toBe(true);
  });
  it('production stops after the window; population growth continues in real time', () => {
    const base = baseState({ population: 60, troops: 0 });
    const w = run(base, 9 * H, 9 * H);
    const away = run(base, 24 * H, 9 * H);
    expect(away.state.resources).toEqual(w.state.resources);
    expect(away.state.population).toBeGreaterThan(w.state.population);
    expect(away.state.population).toBeLessThanOrEqual(130);
  });
  it('overflow is lost at the storage cap; Dangal uses its own cap', () => {
    const s = baseState({ resources: { kahoy: 2499, dangal: 349.9 }, buildings: { bulwagan: 1 } });
    const r = run(s, 5 * H);
    expect(r.state.resources.kahoy).toBe(2500);
    expect(r.state.resources.dangal).toBe(350);
  });
  it('a fresh game (Kamalig L0) settles; the L0 storage cap is 1,500', () => {
    const fresh = createInitialEconomyState(rules);
    expect(fresh.buildings.kamalig).toBe(0);
    expect(run(fresh, H).economySteps).toBe(12);
    const r = run({ ...fresh, resources: { ...fresh.resources, kahoy: 1499 } }, 5 * H);
    expect(r.state.resources.kahoy).toBe(1500);
  });
});

describe('stock above the storage cap is preserved (E-1)', () => {
  const over = () => baseState({ resources: { kahoy: 3000, palay: 3000 } }); // cap at Kamalig L1 = 2500
  it('is never reduced by settlement and receives no further production', () => {
    const r = run(over(), 5 * H);
    expect(r.state.resources.kahoy).toBe(3000);
    expect(r.state.resources.palay).toBe(3000);
    expect(run(r.state, 5 * H).state.resources.kahoy).toBe(3000); // subsequent settlement
  });
  it('consumption can still lower over-cap Palay (production below consumption)', () => {
    const s = baseState({ resources: { palay: 3000 }, troops: 1000 }); // c = 270+ > p = 90
    const r = run(s, H);
    expect(r.state.resources.palay).toBeLessThan(3000);
    expect(r.state.resources.palay).toBeGreaterThan(2500);
  });
  it('once spent below the cap, accumulation resumes and stops at the cap', () => {
    const s = baseState({ resources: { kahoy: 2499 } });
    expect(run(s, 2 * H).state.resources.kahoy).toBe(2500);
  });
  it('under-cap behavior is unchanged', () => {
    expect(run(baseState({ resources: { kahoy: 100 } }), H).state.resources.kahoy).toBeCloseTo(170, 6);
  });
});

describe('tail growth partial steps (audit §4)', () => {
  const grow = (pop: number, dtHours: number) => Math.max(1, 0.03 * pop) * dtHours;
  const tailOnly = (elapsedMs: number, pop = 60) =>
    run(baseState({ population: pop }), elapsedMs, 0).state.population;
  it('a 7-minute tail is one 5-minute growth step plus one exact 2-minute partial step', () => {
    const afterFive = 60 + grow(60, 5 / 60);
    expect(tailOnly(7 * MIN)).toBeCloseTo(afterFive + grow(afterFive, 2 / 60), 12);
  });
  it('window/tail boundary mid-step: economy remainder is kept, tail growth is applied once', () => {
    const r = run(baseState({ population: 60 }), 10 * MIN, 7 * MIN);
    expect(r.economySteps).toBe(1);
    expect(r.remainderMs).toBe(2 * MIN); // not consumed by the tail
    // next settlement: 2 min carried + 3 min credited completes exactly one more economy step
    const next = run(r.state, 3 * MIN, 3 * MIN, r.remainderMs);
    expect(next.economySteps).toBe(1);
    expect(next.remainderMs).toBe(0);
  });
});

describe('input validation', () => {
  it('rejects credited > elapsed and bad remainders', () => {
    expect(() => run(baseState(), H, 2 * H)).toThrow(RangeError);
    expect(() => run(baseState(), H, H, rules.stepMs)).toThrow(RangeError);
    expect(() => run(baseState(), 1.5)).toThrow(RangeError);
  });
});
