import { describe, expect, it } from 'vitest';
import { kingdomView, prepView, suggestedArmy, trainQuote, type KingdomView } from '../../application/view';
import type { GameBuildingId } from '../../content/game/types';
import { troopTotal } from '../../core/index';
import { G, army, harness, repo } from '../fixtures/game';

const HOUR = 3_600_000;

describe('Release 1 playthrough using only player commands', () => {
  it('a new kingdom can win all four chapters, and the save stays valid throughout', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    s.upgrade('sanayan');
    s.train('firstMuster');
    // Buildings with the level to reach, in order; one builder.
    const plan: readonly [GameBuildingId, number][] = [
      ['bahayHari', 2], ['minahan', 1], ['kamalig', 1], ['sanayan', 2], ['palayan', 2], ['tahanan', 2],
      ...[3, 4, 5, 6, 7, 8, 9, 10].flatMap((n): [GameBuildingId, number][] => [['bahayHari', n], ['palayan', n], ['sanayan', n], ['tahanan', n], ['minahan', n], ['kamalig', n]]),
    ];
    // Trains only while the fields can feed the army, and later leaves rice for the builders.
    const fed = (v: KingdomView): boolean => v.resources.find((x) => x.id === 'palay')!.perHour > 4 && s.document.economy.resources.palay > (v.kingdomLevel >= 7 ? 4000 : 500);
    const wonAt: number[] = [];
    let hours = 0;
    for (; hours < 24 * 150 && s.document.stageStars.some((x) => x === 0); hours++) {
      const v = kingdomView(G, s.document);
      const next = plan.find(([id, to]) => (v.buildings.find((b) => b.id === id)?.level ?? 0) < to);
      if (next) s.upgrade(next[0]);
      const n = Math.min(60, trainQuote(G, s.document, 'talim', 0).max);
      if (n >= 10 && (!next || next[1] > 2 || ['palayan', 'tahanan'].includes(next[0])) && fed(v) && (v.kingdomLevel < 5 || troopTotal(v.army.available) + troopTotal(v.army.wounded) < v.army.cap)) s.train(army(0, n));
      if (s.document.stageStars[2]! > 0) {
        s.setLeader('marikit');
        for (const id of ['lapuLapu', 'habagat'] as const) if (!s.document.lieutenants.includes(id)) s.toggleLieutenant(id);
      }
      // Trains again in the highest open rank before new troops join.
      const rank = v.army.ranks.filter((x) => x.open).at(-1)?.rank ?? 1;
      for (const from of rank === 3 ? [2, 1] as const : rank === 2 ? [1] as const : []) {
        const again = Math.min(60, trainQuote(G, s.document, 'talim', 0, rank, from).max);
        if (again >= 10 && fed(v)) s.train(army(0, again), rank, from);
      }
      if (v.kingdomLevel >= 5) for (const id of ['marikit', 'lapuLapu', 'habagat'] as const) s.useAral(id, 1, 'medium');
      const stage = s.document.stageStars.indexOf(0) + 1;
      const formation = v.kingdomLevel >= 2 ? 'sibat' : 'hanay';
      const troops = suggestedArmy(kingdomView(G, s.document).army.byRank, kingdomView(G, s.document).army.cap);
      if (prepView(G, s.document, { stage, troops, formation }).outlook === 'likely') s.fight(stage, troops, formation);
      else if (hours % (v.kingdomLevel >= 7 ? 24 : 4) === 0) for (const old of [stage - 1, stage - 2]) if (old > 0 && prepView(G, s.document, { stage: old, troops, formation }).outlook === 'likely' && s.document.sweep.bank > 0) { s.fight(old, troops, formation); break; }
      s.document.stageStars.forEach((x, k) => { if (x > 0) wonAt[k] ??= hours; });
      h.time.pass(HOUR);
      s.tick();
    }
    expect(s.document.stageStars.every((x) => x > 0)).toBe(true);
    expect(s.document.inventory.panawagan).toBeGreaterThan(3 + 16 + 4 * 10); // the rest came from mission chests, given at the daily reset
    expect(s.document.inventory).toMatchObject({ aralSmall: 2 + 2 + 3 + 3 + 3 + 4 + 4 + 4 + 5 + 5 + 5 + 6 + 6 + 6 + 7 + 7 + 7 + 8 + 8 + 8 });
    expect(s.holdCouncil()).toMatchObject({ ok: true, ending: { id: 'council', allies: [] } });
    await s.suspend();
    const r = await repo(h.store).load();
    expect(r.status === 'loaded' && r.document).toEqual(s.document);
  }, 30_000);
});
