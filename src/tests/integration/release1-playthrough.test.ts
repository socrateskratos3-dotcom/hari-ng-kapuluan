import { describe, expect, it } from 'vitest';
import { kingdomView, prepView, suggestedArmy, trainQuote, type KingdomView } from '../../application/view';
import type { GameBuildingId } from '../../content/game/types';
import { troopTotal } from '../../core/index';
import { G, army, harness, repo } from '../fixtures/game';

const HOUR = 3_600_000;

describe('Release 1 playthrough using only player commands', () => {
  it('a new kingdom can win all seven chapters, and the save stays valid throughout', async () => {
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
        s.bestSquads();
      }
      // Trains again in the highest open rank before new troops join.
      const rank = v.army.ranks.filter((x) => x.open).at(-1)?.rank ?? 1;
      for (const from of rank === 3 ? [2, 1] as const : rank === 2 ? [1] as const : []) {
        const again = Math.min(60, trainQuote(G, s.document, 'talim', 0, rank, from).max);
        if (again >= 10 && fed(v)) s.train(army(0, again), rank, from);
      }
      if (v.kingdomLevel >= 5) for (const id of (s.document.stageStars[19]! > 0 ? ['bagwis', 'marikit'] as const : ['marikit', 'lapuLapu', 'habagat'] as const)) s.useAral(id, 1, 'medium');
      // Before the last chapter the ruler also teaches the two heroes who fight there.
      if (s.document.stageStars[19]! > 0) for (const id of ['bagwis', 'marikit'] as const) for (const slot of ['active', 'passive', 'command'] as const) s.upgradeSkill(id, slot);
      const stage = s.document.stageStars.indexOf(0) + 1;
      // At the burning mountain of Stage 30, a shield wall is worth more than a hard attack.
      // In the fog of Chapter 7 a line that holds hands loses far less.
      const formation = stage === 30 ? 'pader' : stage > 30 ? 'hanay' : v.kingdomLevel >= 2 ? 'sibat' : 'hanay';
      // The storm of Chapter 5 weakens some troops, so the ruler also trains others and takes the better army.
      // Chapter 7 hides many archers in the fog, and Talim beat archers.
      const more = stage > 30 ? 'talim' : 'bantay';
      if (stage > 20 && v.army.available[more] < v.army.cap) { const m = Math.min(60, trainQuote(G, s.document, more, 0, rank).max); if (m >= 10) s.train(more === 'talim' ? army(0, m) : army(m), rank); }
      const usual = suggestedArmy(kingdomView(G, s.document).army.byRank, kingdomView(G, s.document).army.cap);
      const other = Math.min(v.army.cap, s.document.army.available[more]);
      const dry = more === 'talim' ? army(0, other) : army(other);
      const troops = stage > 20 && prepView(G, s.document, { stage, troops: dry, formation }).outlook === 'likely' ? dry : usual;
      if (prepView(G, s.document, { stage, troops, formation }).outlook === 'likely') s.fight(stage, troops, formation);
      else if (hours % (v.kingdomLevel >= 7 ? 24 : 4) === 0) for (const old of [stage - 1, stage - 2]) if (old > 0 && prepView(G, s.document, { stage: old, troops, formation }).outlook === 'likely' && s.document.sweep.bank > 0) { s.fight(old, troops, formation); break; }
      s.document.stageStars.forEach((x, k) => { if (x > 0) wonAt[k] ??= hours; });
      h.time.pass(HOUR);
      s.tick();
    }
    expect(s.document.stageStars.every((x) => x > 0)).toBe(true);
    expect(s.document.inventory.panawagan).toBeGreaterThan(3 + 20 + 5 * 10); // the rest came from mission chests, given at the daily reset
    expect(s.document.inventory).toMatchObject({ aralSmall: 2 + 2 + 3 + 3 + 3 + 4 + 4 + 4 + 5 + 5 + 5 + 6 + 6 + 6 + 7 + 7 + 7 + 8 + 8 + 8 + 9 + 9 + 9 + 10 + 10 + 10 + 11 + 11 + 11 + 12 + 12 + 12 + 13 + 13 + 13 });
    expect(s.holdCouncil()).toMatchObject({ ok: true, ending: { id: 'council', allies: [] } });
    await s.suspend();
    const r = await repo(h.store).load();
    expect(r.status === 'loaded' && r.document).toEqual(s.document);
  }, 60_000);
});
