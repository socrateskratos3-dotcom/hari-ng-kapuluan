import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { arenaSide, giantTaken, helpBuild, startUpgrade, strikeGiant, takeGiant, upgradeTimeMs } from '../../core/index';
import { COLORS, GIANT, SIGNS } from '../../ui/samahan-text';
import { G, T0, army, fresh, levels, rich, withTroops, won } from '../fixtures/game';

const R = G.samahan;
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const reads = (d: SaveDocument): SaveDocument => parseSaveDocument(JSON.parse(JSON.stringify(d)), G);
const kingdom = (kl: number): SaveDocument => rich(levels(fresh(), { bahayHari: kl, tahanan: kl, kamalig: kl }, kl));

describe('help from the samahan', () => {
  const d = must(startUpgrade(G, { ...kingdom(5), facilities: { sanayan: 1, pandayan: 0 } }, 'palayan', T0)).state;
  const full = upgradeTimeMs(G, 'palayan', d.builder!.toLevel);
  it('takes over a share of the work, once for each helper', () => {
    const one = must(helpBuild(G, d, T0, 2, T0));
    expect(one.savedMs).toBe(2 * Math.floor(full * R.help.each));
    expect(helpBuild(G, one.state, T0, 2, T0).ok).toBe(false);
    const all = must(helpBuild(G, one.state, T0, 99, T0));
    expect(d.builder!.endUtcMs - all.state.builder!.endUtcMs).toBe(R.help.max * Math.floor(full * R.help.each));
    expect(reads(all.state).builder!.helped).toBe(R.help.max);
  });
  it('is only for that building, and never ends work in the past', () => {
    expect(helpBuild(G, d, T0 + 1, 2, T0).ok).toBe(false);
    expect(helpBuild(G, kingdom(5), T0, 2, T0).ok).toBe(false);
    expect(helpBuild(G, d, T0, 0, T0).ok).toBe(false);
    const late = d.builder!.endUtcMs - 1000;
    expect(must(helpBuild(G, d, T0, 5, late)).state.builder!.endUtcMs).toBe(late);
    expect(() => reads({ ...d, builder: { ...d.builder!, helped: 6 } })).toThrow();
  });
});

describe('the giant', () => {
  const hit = (kl: number, id = R.giant.order[0]!): number => {
    const d = withTroops({ ...kingdom(kl), stageStars: won(1) }, army(90, 90, 90));
    const side = must(arenaSide(G, d, { troops: army(90, 90, 90), formation: 'hanay' }, T0));
    return strikeGiant(G, side.side, side.army, { id, level: 1, hp: R.giant.hp, before: 0 }, 7).giant!.damage;
  };
  it('outlasts every army, which goes home unhurt after doing real damage', () => {
    const d = withTroops(kingdom(5), army(90, 90, 90));
    const side = must(arenaSide(G, d, { troops: army(90, 90, 90), formation: 'hanay' }, T0));
    const r = strikeGiant(G, side.side, side.army, { id: 'pugita', level: 3, hp: 1000, before: 10 }, 7);
    expect(r.result.winner).toBe('enemy');
    expect(r.giant).toMatchObject({ id: 'pugita', level: 3, hp: 1000, before: 10 });
    expect(Object.values(r.own.wounded).concat(Object.values(r.own.dead)).every((n) => n === 0)).toBe(true);
    expect(strikeGiant(G, side.side, side.army, { id: 'pugita', level: 3, hp: 1000, before: 10 }, 7)).toEqual(r);
  });
  it('can be driven home in a week by a few active rulers', () => {
    for (const id of R.giant.order) { const strikes = R.giant.hp / hit(4, id); expect(strikes, id).toBeGreaterThan(3); expect(strikes, id).toBeLessThan(28); }
  });
  it('gives each reward once', () => {
    const d = kingdom(8);
    const two = must(takeGiant(G, d, 100, 1, 2));
    expect(two.granted).toMatchObject({ resources: { ginto: 300, dangal: 40 }, items: { husay: 3 } });
    expect(takeGiant(G, two.state, 100, 1, 2).ok).toBe(false);
    const four = must(takeGiant(G, two.state, 100, 1, 9));
    expect(giantTaken(four.state, 100)).toBe(4);
    expect(four.granted.items).toMatchObject({ panawagan: 2, bituin: 3, perlas: 30 });
    expect(must(takeGiant(G, d, 100, 11, 1)).granted.resources.ginto).toBe(600);
    let s = four.state;
    for (const w of [101, 102, 103, 104]) s = must(takeGiant(G, s, w, 1, 1)).state;
    expect(reads(s).giants!.map((g) => g.week)).toEqual([101, 102, 103, 104]);
    expect(takeGiant(G, s, 100, 1, 4).ok, 'an old week cannot come back').toBe(false);
    expect(() => reads({ ...s, giants: [{ week: 5, tiers: 9 }] })).toThrow();
    expect(reads(d)).not.toHaveProperty('giants');
  });
});

it('the server uses the same rules as the game', () => {
  const sql = readFileSync(new URL('../../../supabase/samahan.sql', import.meta.url), 'utf8');
  const { hp, growth, top, order, strikesPerDay, rewards } = R.giant;
  expect(JSON.parse(/select '(\{[^']+\})'::jsonb/.exec(sql)?.[1] ?? '')).toEqual({ members: R.members, helps: R.help.max, strikes: strikesPerDay, hp, growth, top, foundKL: R.foundKL, tiers: rewards.length, giants: order });
  expect([COLORS.length, SIGNS.length]).toEqual([6, 6]);
  expect(Object.keys(GIANT).sort()).toEqual([...order].sort());
});
