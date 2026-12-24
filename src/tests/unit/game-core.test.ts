import { describe, expect, it } from 'vitest';
import {
  armyCap, cancelUpgrade, checkBattle, completeUpgrade, earn, fightStage, firstClearReward, recoverWounded, repeatReward, stageUnlocked,
  startTraining, startUpgrade, trainingCost, trainingTimeMs, troopTotal, upgradeCost, upgradeTimeMs, woundedTotal,
  type Outcome,
} from '../../core/index';
import type { SaveDocument } from '../../application/save-document';
import { G, T0, army, fresh, levels, rich, withTroops, won } from '../fixtures/game';

const ok = (r: Outcome<SaveDocument>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const code = (r: Outcome<SaveDocument>): string => (r.ok ? 'ok' : r.code);
const min = (m: number): number => m * 60_000;

describe('buildings (SYS §2, §5)', () => {
  it('costs and times follow the formulas, including level 1', () => {
    expect(upgradeCost(G, 'bahayHari', 2)).toEqual({ kahoy: 150, bakal: 30, ginto: 100 });
    expect(upgradeCost(G, 'bahayHari', 3)).toEqual({ kahoy: 240, bakal: 48, ginto: 160 });
    expect(upgradeCost(G, 'bahayHari', 10)).toEqual({ kahoy: 6442, bakal: 1288, ginto: 4295 });
    expect(upgradeCost(G, 'sanayan', 1)).toEqual({ kahoy: 72, bakal: 18, ginto: 36 });
    expect(upgradeCost(G, 'palayan', 3)).toEqual({ kahoy: 145, ginto: 58 });
    expect(upgradeTimeMs(G, 'bahayHari', 2)).toBe(min(5));
    expect(upgradeTimeMs(G, 'minahan', 1)).toBe(min(1));
    expect(upgradeTimeMs(G, 'minahan', 3)).toBe(min(3.8));
  });
  it('gates by Kingdom Level and the Bahay-Hari rule', () => {
    expect(startUpgrade(G, fresh(), 'minahan', T0)).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL', amount: 2 });
    expect(startUpgrade(G, fresh(), 'palayan', T0)).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL', amount: 2 });
    expect(startUpgrade(G, levels(fresh(), { bahayHari: 2 }), 'bahayHari', T0)).toMatchObject({ code: 'NEEDS_OTHER_BUILDINGS', amount: 2 });
    expect(code(startUpgrade(G, rich(levels(fresh(), { bahayHari: 2, palayan: 2, tahanan: 2 })), 'bahayHari', T0))).toBe('ok');
    expect(code(startUpgrade(G, levels(fresh(), { bahayHari: 10 }), 'bahayHari', T0))).toBe('MAX_LEVEL');
  });
  it('one builder; spending is atomic; shortfall is reported', () => {
    const s = ok(startUpgrade(G, fresh(), 'bahayHari', T0));
    expect(s.economy.resources).toEqual({ palay: 500, kahoy: 150, bakal: 70, ginto: 100, dangal: 20 });
    expect(code(startUpgrade(G, s, 'kamalig', T0))).toBe('BUILDER_BUSY');
    const poor = fresh();
    const r = startUpgrade(G, { ...poor, economy: { ...poor.economy, resources: { ...poor.economy.resources, kahoy: 10.5 } } }, 'kamalig', T0);
    expect(r).toEqual({ ok: false, code: 'NOT_ENOUGH_RESOURCES', missing: { kahoy: 50 } });
  });
  it('first Sanayan is instant and grants Founders’ Salvage exactly once', () => {
    const s = ok(startUpgrade(G, fresh(), 'sanayan', T0));
    expect(s.builder).toBeNull();
    expect(s.facilities.sanayan).toBe(1);
    expect(s.economy.resources.bakal).toBe(100 - 18 + 150);
    const again = ok(startUpgrade(G, rich(levels(s, { bahayHari: 2 })), 'sanayan', T0));
    expect(again.builder?.endUtcMs).toBe(T0 + min(2));
    expect(completeUpgrade(G, again, again.builder!).economy.resources.bakal).toBe(1500 - 30);
  });
  it('cancel refunds 80%, capped by storage, and frees the builder', () => {
    const s = ok(cancelUpgrade(G, ok(startUpgrade(G, fresh(), 'bahayHari', T0))));
    expect(s.economy.resources).toMatchObject({ kahoy: 270, bakal: 94, ginto: 180 });
    expect(s.economy.buildings.bahayHari).toBe(1);
    expect(code(cancelUpgrade(G, s))).toBe('NOTHING_TO_CANCEL');
  });
  it('earn loses the overflow but never removes stock already above the cap', () => {
    const e = fresh().economy;
    expect(earn(G, e, { palay: 5000 })).toMatchObject({ credited: { palay: 1000 }, economy: { resources: { palay: 1500 } } });
    const over = { ...e, resources: { ...e.resources, palay: 1700 } };
    expect(earn(G, over, { palay: 50 }).economy.resources.palay).toBe(1700);
  });
});

describe('training (SYS §14)', () => {
  const base = levels(rich(fresh()), {}, 1);
  it('first muster is the documented instant 40 + 40 batch, once', () => {
    const s = ok(startTraining(G, base, 'firstMuster', T0));
    expect(s.army.available).toEqual(army(40, 40));
    expect(s.economy.troops).toBe(80);
    expect(trainingCost(G, army(40, 40))).toEqual({ palay: 480, kahoy: 120, bakal: 200, ginto: 40 });
    expect(code(startTraining(G, s, 'firstMuster', T0))).toBe('ALREADY_USED');
  });
  it('time uses the Sanayan speed; troops in training do not count yet', () => {
    expect(trainingTimeMs(G, army(10), 1)).toBe(60_000);
    expect(trainingTimeMs(G, army(10), 6)).toBe(48_000);
    const s = ok(startTraining(G, base, army(10), T0));
    expect(s.economy.troops).toBe(0);
    expect(code(startTraining(G, s, army(1), T0))).toBe('TRAINING_BUSY');
  });
  it('refuses bad amounts, missing buildings and missing resources', () => {
    for (const a of [army(), army(-1), army(1.5), army(NaN)]) expect(code(startTraining(G, base, a, T0))).toBe('INVALID_AMOUNT');
    expect(startTraining(G, fresh(), army(1), T0)).toMatchObject({ code: 'NEEDS_BUILDING', building: 'sanayan' });
    expect(startTraining(G, base, army(0, 0, 0, 1), T0)).toMatchObject({ code: 'NEEDS_BUILDING', building: 'pantalan' });
    expect(code(startTraining(G, base, army(1000), T0))).toBe('NOT_ENOUGH_RESOURCES');
  });
});

describe('campaign battles (SYS §15, §17; Decisions 18C, 23)', () => {
  const ready = withTroops(levels(fresh(), {}, 1), army(40, 40));
  const order = { stage: 1, troops: army(40, 40), formation: 'hanay' as const };
  it('ArmyCap is 150 + 5 x Pamumuno + 50 x Sanayan level', () => expect(armyCap(G, ready)).toBe(240));
  it('rewards follow the first-clear table', () => {
    expect(firstClearReward(G, 1)).toEqual({ resources: { palay: 85, kahoy: 85, ginto: 110 }, aralSmall: 2, panawagan: 1, heroXp: 70 });
    expect(firstClearReward(G, 4)).toEqual({ resources: { palay: 160, kahoy: 160, ginto: 200 }, aralSmall: 3, panawagan: 1, heroXp: 130 });
  });
  it('refuses locked stages, locked formations and impossible armies', () => {
    const c = (o: object) => checkBattle(G, ready, { ...order, ...o })?.code;
    expect(c({})).toBeUndefined();
    for (const stage of [0, 2, 5, 1.5]) expect(c({ stage })).toBe('STAGE_LOCKED');
    expect(c({ formation: 'sibat' })).toBe('FORMATION_LOCKED');
    expect(c({ formation: 'toString' })).toBe('FORMATION_LOCKED');
    expect(c({ troops: army() })).toBe('EMPTY_ARMY');
    expect(c({ troops: army(41) })).toBe('NOT_ENOUGH_TROOPS');
    expect(checkBattle(G, withTroops(ready, army(300)), { ...order, troops: army(241) })?.code).toBe('OVER_ARMY_CAP');
  });
  it('a win conserves troops, unlocks the next stage and pays the first clear once', () => {
    const r = fightStage(G, ready, order, T0);
    if (!r.ok) throw new Error(r.code);
    const p = r.report.result.player;
    expect(r.report.result.winner).toBe('player');
    expect(troopTotal(r.state.army.available)).toBe(80 - troopTotal(p.lost));
    expect(woundedTotal(r.state)).toEqual(p.wounded);
    expect(r.state.economy.troops).toBe(80 - troopTotal(p.dead));
    expect(r.state.inventory).toMatchObject({ panawagan: 4, aralSmall: 2 });
    expect(r.state.economy.resources).toMatchObject({ palay: 585, kahoy: 385, ginto: 310 });
    expect(stageUnlocked(G, r.state, 2)).toBe(true);
    const again = fightStage(G, withTroops(r.state, army(200)), { ...order, troops: army(200) }, T0);
    if (!again.ok) throw new Error(again.code);
    expect(again.report).toMatchObject({ repeat: true, reward: repeatReward(G, 1) });
    expect(again.state.inventory).toEqual(r.state.inventory);
    expect(again.state.economy.resources.ginto).toBe(r.state.economy.resources.ginto + 44);
    expect(again.state.stageStars[0]).toBe(Math.max(r.report.result.stars, again.report.result.stars));
  });
  it('a loss pays nothing and unlocks nothing', () => {
    const r = fightStage(G, ready, { ...order, troops: army(5) }, T0);
    if (!r.ok) throw new Error(r.code);
    expect(r.report.result.winner).toBe('enemy');
    expect(r.report.reward).toBeNull();
    expect(r.state.stageStars).toEqual(won());
    expect(r.state.economy.resources).toEqual(ready.economy.resources);
  });
  it('wounded return exactly 20 minutes later and eat meanwhile', () => {
    const r = fightStage(G, ready, order, T0);
    if (!r.ok) throw new Error(r.code);
    expect(recoverWounded(r.state, T0 + min(20) - 1).state).toBe(r.state);
    const healed = recoverWounded(r.state, T0 + min(20)).state;
    expect(healed.army.wounded).toEqual([]);
    expect(troopTotal(healed.army.available)).toBe(healed.economy.troops);
    expect(healed.economy.troops).toBe(r.state.economy.troops);
  });
});
