import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, prepView } from '../../application/view';
import { dayIndexAt, fightStage, firstClearReward, newSweep, nextResetUtcMs, refreshSweep, repeatReward, sweepStage, type BattleReport, type Outcome } from '../../core/index';
import { G, T0, TZ, army, fresh, harness, levels, repo, upgrade, withTroops, won, seasoned } from '../fixtures/game';

const H = 3_600_000;
const DAY = 24 * H;
const d: SaveDocument = { ...withTroops(levels(fresh(), { bahayHari: 2, kamalig: 3 }, 1), army(90, 90, 60)), stageStars: won(3, 1) };
const order = { stage: 1, troops: army(90, 90, 60), formation: 'hanay' as const };
const bank = (n: number, s = d): SaveDocument => ({ ...s, sweep: { ...s.sweep, bank: n } });
const run = (r: Outcome<SaveDocument, { report: BattleReport }>) => { if (!r.ok) throw new Error(r.code); return r; };

describe('repeat wins (SYS §17)', () => {
  it('give 40% resources and 25% XP and use one of the allowance', () => {
    expect(repeatReward(G, 1)).toEqual({ resources: { palay: 34, kahoy: 34, ginto: 44 }, aralSmall: 0, panawagan: 0, heroXp: 17.5 });
    expect(repeatReward(G, 4)).toEqual({ resources: { palay: 64, kahoy: 64, ginto: 80 }, aralSmall: 0, panawagan: 0, heroXp: 32.5 });
    const r = run(fightStage(G, d, order, T0));
    expect(r.report).toMatchObject({ repeat: true, reward: { heroXp: 17.5, resources: { ginto: 44 } } });
    expect(r.state.sweep.bank).toBe(9);
    expect(r.state.heroXp.bagwis).toBe(17.5);
    expect(r.state.inventory).toEqual(d.inventory);
    expect(r.state.economy.resources.ginto).toBe(d.economy.resources.ginto + 44);
    expect(parseSaveDocument(r.state, G)).toEqual(r.state);
  });
  it('give nothing at 0, but still record stars; first wins never use the allowance', () => {
    const weak = bank(0, { ...d, stageStars: won(1) });
    const r = run(fightStage(G, weak, order, T0));
    expect(r.report).toMatchObject({ repeat: true, reward: null });
    expect(r.state.stageStars[0]).toBe(3);
    expect([r.state.sweep.bank, r.state.heroXp.bagwis, r.state.economy.resources]).toEqual([0, 0, d.economy.resources]);
    const first = run(fightStage(G, bank(0, { ...d, stageStars: won() }), order, T0));
    expect(first.report).toMatchObject({ repeat: false, reward: { heroXp: 70 } });
    expect(first.state.sweep.bank).toBe(0);
  });
  it('a defeat uses and gives nothing', () => {
    const r = run(sweepStage(G, d, { ...order, troops: army(1) }, T0));
    expect(r.report).toMatchObject({ reward: null, result: { winner: 'enemy' } });
    expect([r.state.sweep, r.state.heroXp]).toEqual([d.sweep, d.heroXp]);
  });
});

describe('Sweep', () => {
  it('is the same battle as fighting it', () => expect(sweepStage(G, d, order, T0)).toEqual(fightStage(G, d, order, T0)));
  it('needs three stars, allowance and a legal army', () => {
    expect(sweepStage(G, d, { ...order, stage: 2 }, T0)).toMatchObject({ code: 'SWEEP_LOCKED' });
    expect(sweepStage(G, d, { ...order, stage: 9 }, T0)).toMatchObject({ code: 'SWEEP_LOCKED' });
    expect(sweepStage(G, bank(0), order, T0)).toMatchObject({ code: 'NO_ATTEMPTS' });
    expect(sweepStage(G, d, { ...order, troops: army(91) }, T0)).toMatchObject({ code: 'NOT_ENOUGH_TROOPS' });
    expect([prepView(G, d, order).sweepable, prepView(G, d, { ...order, stage: 2 }).sweepable, prepView(G, bank(0), order).sweepable]).toEqual([true, false, false]);
  });
});

describe('daily reset (SYS §27)', () => {
  it('is at 04:00 in the time zone the game began in', () => {
    const at = (iso: string): number => dayIndexAt(G, TZ, Date.parse(iso));
    expect(at('2026-12-23T04:00:00+08:00') - at('2026-12-23T03:59:59+08:00')).toBe(1);
    expect(at('2026-12-24T03:59:59+08:00')).toBe(at('2026-12-23T04:00:00+08:00'));
    const next = nextResetUtcMs(G, newSweep(G, TZ, Date.parse('2026-12-23T05:00:00+08:00')));
    expect(next).toBe(Date.parse('2026-12-24T04:00:00+08:00'));
    expect(nextResetUtcMs(G, newSweep(G, 300, Date.parse('2026-12-23T03:00:00-05:00')))).toBe(Date.parse('2026-12-23T04:00:00-05:00'));
  });
  it('adds 10 for each day up to 20, one day at most for time away, and ignores a clock set back', () => {
    const after = (n: number, days: number, max: number): number => refreshSweep(G, bank(n), T0 + days * DAY, max).sweep.bank;
    expect([after(0, 1, 1), after(4, 1, 1), after(15, 1, 1), after(0, 3, 1), after(0, 3, Infinity)]).toEqual([10, 14, 20, 10, 20]);
    expect(refreshSweep(G, bank(3), T0 - 5 * DAY, 1)).toEqual(bank(3));
    const jumped = refreshSweep(G, bank(0), T0 + 3 * DAY, 1);
    expect(refreshSweep(G, jumped, T0 + 3 * DAY, 1)).toBe(jumped);
  });
  it('works in play, across a restart and in what the player sees', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    await s.importSave(await repo().exportText(bank(2)));
    const wait = kingdomView(G, s.document).repeat.resetSeconds;
    expect(kingdomView(G, s.document).repeat).toMatchObject({ left: 2, perDay: 10, max: 20 });
    h.time.pass((wait - 1) * 1000); s.tick();
    expect(s.document.sweep.bank).toBe(2);
    h.time.pass(1000); s.tick();
    expect(s.document.sweep.bank).toBe(12);
    expect(s.sweep(1, order.troops, 'hanay')).toMatchObject({ ok: true, report: { repeat: true } });
    await s.suspend();
    h.time.wall += 5 * DAY;
    const again = h.make();
    await again.start();
    expect(again.document.sweep.bank).toBe(20);
    await again.suspend();
    h.time.wall -= 3 * DAY;
    const back = h.make();
    await back.start();
    expect(back.document.sweep).toEqual(again.document.sweep);
  });
});

describe('saves', () => {
  it('upgrades v8 with a full day and refuses bad values', () => {
    const { sweep: _sweep, ...old } = d;
    expect(parseSaveDocument(upgrade(old, 8), G)).toEqual(seasoned(d));
    const s = d.sweep;
    for (const sweep of [undefined, {}, { ...s, bank: 21 }, { ...s, bank: -1 }, { ...s, bank: 1.5 }, { ...s, dayIndex: 0.5 }, { ...s, anchorOffsetMin: 9999 }]) {
      expect(() => parseSaveDocument({ ...d, sweep }, G)).toThrow();
    }
    expect(() => parseSaveDocument({ ...d, heroXp: { ...d.heroXp, bagwis: 17.3 } }, G)).toThrow();
  });
});

describe('Chapter 2', () => {
  const at = (kl: number): SaveDocument => ({ ...withTroops(levels(fresh(), { bahayHari: kl }, 1), army(90, 90, 60)), stageStars: won(1, 1, 1, 1, 1) });
  it('opens at Kingdom Level 3 after Stage 5, and is checked in saves', () => {
    expect(fightStage(G, at(2), { ...order, stage: 6 }, T0)).toEqual({ ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: 3 });
    expect(fightStage(G, at(3), { ...order, stage: 6 }, T0).ok).toBe(true);
    expect(fightStage(G, at(3), { ...order, stage: 7 }, T0)).toMatchObject({ code: 'STAGE_LOCKED' });
    expect(fightStage(G, at(3), { ...order, stage: 36 }, T0)).toMatchObject({ code: 'STAGE_LOCKED' });
    expect(kingdomView(G, at(2)).stages[5]).toEqual({ stage: 6, chapter: 2, weather: null, fire: null, fog: null, stars: 0, unlocked: false, needsKL: 3 });
    expect(() => parseSaveDocument({ ...at(2), stageStars: won(1, 1, 1, 1, 1, 1) }, G)).toThrow();
  });
  it('older saves gain it, not yet won', () => {
    expect((parseSaveDocument(upgrade(at(2), 12), G)).stageStars).toEqual(won(1, 1, 1, 1, 1));
    expect(firstClearReward(G, 10).panawagan).toBe(10);
  });
});

describe('Stage 5', () => {
  it('the boss gives 10 Panawagan Tokens on the first win, and none on a repeat', () => {
    expect(firstClearReward(G, 5)).toMatchObject({ panawagan: 10, resources: { palay: 185, kahoy: 185, ginto: 230 }, aralSmall: 3 });
    expect([1, 2, 3, 4].map((n) => firstClearReward(G, n).panawagan)).toEqual([1, 1, 1, 1]);
    expect(repeatReward(G, 5).panawagan).toBe(0);
  });
  it('older saves gain it, not yet won', () => {
    const old = { ...d, stageStars: [3, 2, 1, 1] };
    const now = parseSaveDocument(upgrade(old, 11), G);
    expect(now.stageStars).toEqual(won(3, 2, 1, 1));
    expect(kingdomView(G, now).stages[4]).toMatchObject({ stage: 5, stars: 0, unlocked: true });
  });
});
