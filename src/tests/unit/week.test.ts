import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { claimLogin, claimWeekly, daysToNewWeek, fightStage, refreshDay, sendGift, weekOf, weeklyProgress, type WeekState } from '../../core/index';
import { G, T0, army, fresh, harness, levels, repo, rich, upgrade, withTroops } from '../fixtures/game';

const DAY = 86_400_000;
const at = (kl: number, week: Partial<WeekState> = {}): SaveDocument => {
  const d = levels(fresh(), { bahayHari: kl, pantalan: kl >= 3 ? 1 : 0 });
  return { ...d, week: { ...d.week, ...week } };
};
/** Moves on by whole days. */
const later = (s: SaveDocument, days: number) => refreshDay(G, s, T0 + days * DAY, 1);
const toMonday = daysToNewWeek(fresh().sweep.dayIndex) + 1;

describe('weekly missions (SYS §24)', () => {
  it('begin on Monday at 04:00', () => {
    // 2027-01-18 is a Monday; the kingdom is in UTC+8, so 04:00 there is 20:00 UTC on Sunday.
    const monday = Date.UTC(2027, 0, 17, 20);
    const index = (t: number): number => refreshDay(G, fresh(), t, 1).state.sweep.dayIndex;
    expect(weekOf(index(monday)) - weekOf(index(monday - 1))).toBe(1);
    expect(weekOf(index(monday + 7 * DAY - 1))).toBe(weekOf(index(monday)));
    expect([daysToNewWeek(index(monday)), daysToNewWeek(index(monday - 1))]).toEqual([6, 0]);
  });
  it('count won battles, and nothing for lost ones', () => {
    const go = (n: number, d: SaveDocument) => { const r = fightStage(G, d, { stage: 1, troops: army(n), formation: 'hanay' }, T0); if (!r.ok) throw new Error(r.code); return r; };
    const strong = go(150, withTroops(at(5), army(150)));
    expect(strong.report.result.winner).toBe('player');
    expect(strong.state.week.wins).toBe(1);
    const weak = go(1, withTroops(at(5), army(1)));
    expect(weak.report.result.winner).toBe('enemy');
    expect(weak.state.week.wins).toBe(0);
  });
  it('count Ugnayan with one people, not the sum', () => {
    let s = rich(at(3));
    for (const [f, parts] of [['ilaya', 2], ['amihan', 3]] as const) {
      const r = sendGift(G, s, f, parts);
      if (!r.ok) throw new Error(r.code);
      expect(r.state.week.bonds[f]).toBe(r.gain);
      s = r.state;
    }
    const gains = Object.values(s.week.bonds);
    expect(gains).toHaveLength(2);
    expect(weeklyProgress(s.week, 'bond')).toBe(Math.max(...gains));
  });
  it('pay once, and only when open and finished', () => {
    expect(claimWeekly(G, at(2, { wins: 14 }), 'win')).toMatchObject({ code: 'NOT_READY' });
    expect(claimWeekly(G, at(1, { wins: 15 }), 'win')).toMatchObject({ code: 'NOT_READY' });
    expect(claimWeekly(G, at(2, { voyages: 10 }), 'expedition')).toMatchObject({ code: 'NOT_READY' });
    const s = at(5, { wins: 15 });
    const r = claimWeekly(G, s, 'win');
    if (!r.ok) throw new Error(r.code);
    expect(r.granted).toEqual({ resources: { dangal: 100 }, items: { panawagan: 1, bituin: 3 } });
    expect(r.state.inventory.panawagan).toBe(s.inventory.panawagan + 1);
    expect(claimWeekly(G, r.state, 'win')).toMatchObject({ code: 'NOT_READY' });
  });
  it('keep their progress until Monday, then pay what was forgotten and start again', () => {
    const s = at(3, { wins: 15, voyages: 4 });
    expect(later(s, toMonday - 1).state.week).toEqual(s.week);
    const r = later(s, toMonday);
    expect(r.owed?.items.panawagan).toBe(1);
    expect(r.state.inventory.panawagan).toBe(s.inventory.panawagan + 1);
    expect(r.state.week).toEqual({ wins: 0, voyages: 0, bonds: {}, claimed: [] });
    expect(later({ ...s, week: { ...s.week, claimed: ['win'] } }, toMonday).owed).toBeNull();
  });
});

describe('the login calendar (SYS §24)', () => {
  it('gives one gift a day, pauses for missed days, and starts again after Day 7', () => {
    let s = fresh();
    const got: unknown[] = [];
    for (const day of [0, 1, 5, 6, 7, 20, 21, 22]) {
      s = later(s, day).state;
      const r = claimLogin(G, s);
      if (!r.ok) throw new Error(r.code);
      got.push(r.granted.items);
      s = r.state;
      expect(claimLogin(G, s)).toMatchObject({ code: 'NOT_READY' });
    }
    expect(got[6]).toEqual({ panawagan: 1 });
    expect(s.login.day).toBe(1);
  });
  it('gives nothing more when the clock goes back', () => {
    const r = claimLogin(G, later(fresh(), 3).state);
    if (!r.ok) throw new Error(r.code);
    expect(claimLogin(G, later(r.state, 1).state)).toMatchObject({ code: 'NOT_READY' });
  });
});

describe('saves with weekly missions', () => {
  it('older saves start with an empty week', () => {
    const { week: _w, login: _l, ...old } = fresh();
    expect(parseSaveDocument(upgrade(old, 23), G)).toEqual(fresh());
  });
  it('are kept, and impossible ones refused', async () => {
    const d = fresh();
    const s = { ...d, week: { wins: 16, voyages: 2, bonds: { [Object.keys(d.ties)[0]!]: 5 }, claimed: ['win' as const] }, login: { day: 3, last: d.sweep.dayIndex }, feats: { ...d.feats, wins: 16, voyages: 2 } };
    expect(await repo().importText(await repo().exportText(s))).toBeTruthy();
    expect(parseSaveDocument(s, G).week).toEqual(s.week);
    for (const bad of [{ week: { ...s.week, wins: 3 } }, { week: { ...s.week, wins: -1 } }, { week: { ...s.week, claimed: ['win', 'win'] } }, { week: { ...s.week, claimed: ['toString'] } }, { week: { ...s.week, bonds: { nobody: 5 } } },
      { login: { day: 7, last: 1 } }, { login: { day: 2, last: null } }, { login: { day: 1, last: d.sweep.dayIndex + 1 } }]) {
      expect(() => parseSaveDocument({ ...s, ...bad }, G), JSON.stringify(bad)).toThrow();
    }
  });
  it('the game session claims both', async () => {
    const g = harness().make();
    await g.start();
    expect(g.claimLogin()).toMatchObject({ ok: true });
    expect(g.claimWeekly('win')).toMatchObject({ code: 'NOT_READY' });
    expect(g.document.login.day).toBe(1);
  });
});
