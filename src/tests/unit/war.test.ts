import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { arenaBattle, arenaSide, takeWar, warReward, warStars, type SideSetup } from '../../core/index';
import { WAR } from '../../ui/war-text';
import { G, T0, army, fresh, levels, rich, withTroops } from '../fixtures/game';

const R = G.war;
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const reads = (d: SaveDocument): SaveDocument => parseSaveDocument(JSON.parse(JSON.stringify(d)), G);
const side = (n: number): SideSetup => must(arenaSide(G, withTroops(rich(fresh()), army(n)), { troops: army(n), formation: 'hanay' }, T0)).side;

describe('stars in a war', () => {
  const mean = (mine: number, theirs: number): number => Array.from({ length: 60 }, (_, i) => warStars(G, arenaBattle(G, side(mine), side(theirs), i))).reduce((a, b) => a + b) / 60;
  it('come only from a win, and grow with the strength that is left', () => {
    const lost = arenaBattle(G, side(20), side(100), 7);
    expect([lost.winner, warStars(G, lost)]).toEqual(['enemy', 0]);
    const won = arenaBattle(G, side(100), side(20), 7);
    expect(warStars(G, won)).toBe(3);
    for (const [pct, n] of [[0.01, 1], [R.stars[0], 2], [R.stars[1], 3], [1, 3]] as const) expect(warStars(G, { ...won, player: { ...won.player, hpPct: pct } })).toBe(n);
  });
  it('make a stronger army worth more', () => {
    const by = [80, 100, 120, 160].map((n) => mean(n, 80));
    expect([...by].sort((a, b) => a - b)).toEqual(by);
  });
});

describe('the gifts of a war', () => {
  const d = rich(levels(fresh(), { bahayHari: 5, tahanan: 5, kamalig: 5 }, 5));
  it('are taken once for each war, the oldest first', () => {
    const one = must(takeWar(G, d, 4, 'won', 6));
    expect(one.granted.resources.dangal).toBe((R.rewards.won.resources.dangal ?? 0) + 6 * R.dangalPerStar);
    expect(reads(one.state).lastWar).toBe(4);
    for (const n of [4, 3, 0, 5.5, NaN]) expect(takeWar(G, one.state, n, 'won', 6).ok).toBe(false);
    expect(must(takeWar(G, one.state, 9, 'lost', 0)).state.lastWar).toBe(9);
  });
  it('never count more stars than a ruler can win, and are better for the winners', () => {
    expect(warReward(G, 'won', 99)).toEqual(warReward(G, 'won', R.attacks * 3));
    expect(warReward(G, 'lost', -5)).toEqual(R.rewards.lost);
    const dangal = (['won', 'even', 'lost'] as const).map((k) => R.rewards[k].resources.dangal ?? 0);
    expect(dangal[0]! > dangal[1]! && dangal[1]! > dangal[2]!).toBe(true);
  });
  it('refuse a broken save', () => { for (const x of [0, -1, 1.5, '4', null]) expect(() => reads({ ...d, lastWar: x as number })).toThrow(); });
});

it('has the same rules in the database', () => {
  const sql = readFileSync(new URL('../../../supabase/war.sql', import.meta.url), 'utf8');
  const { fighters, min, attacks, hours, perWeek } = R;
  expect(JSON.parse(/select '(\{[^']+\})'::jsonb/.exec(sql)?.[1] ?? '')).toEqual({ fighters, min, attacks, hours, perWeek });
  expect(Object.keys(WAR).sort()).toEqual(Object.keys(R.rewards).sort());
});
