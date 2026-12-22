import { describe, expect, it } from 'vitest';
import { kingdomView, prepView, suggestedArmy, trainQuote } from '../../application/view';
import type { GameBuildingId } from '../../content/game/types';
import { G, army, commander, harness, repo } from '../fixtures/game';

const HOUR = 3_600_000;

describe('Release 1 playthrough using only player commands', () => {
  it('a new kingdom can win all four stages, and the save stays valid throughout', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    s.upgrade('sanayan');
    s.train('firstMuster');
    const plan: GameBuildingId[] = ['bahayHari', 'minahan', 'kamalig', 'sanayan', 'palayan'];
    let hours = 0;
    for (; hours < 24 * 14 && s.document.stageStars.some((x) => x === 0); hours++) {
      const v = kingdomView(G, s.document, commander);
      const next = plan.find((id) => (v.buildings.find((b) => b.id === id)?.level ?? 0) < (id === 'minahan' || id === 'kamalig' ? 1 : 2));
      if (next) s.upgrade(next);
      if (!next || next === 'palayan') {
        const n = Math.min(40, trainQuote(G, s.document, 'talim', 0).max);
        if (n >= 10) s.train(army(0, n));
      }
      const stage = s.document.stageStars.indexOf(0) + 1;
      const troops = suggestedArmy(s.document.army.available, v.army.cap);
      if (prepView(G, s.document, { stage, troops, formation: 'hanay' }, commander).outlook === 'likely') s.fight(stage, troops, 'hanay');
      h.time.pass(HOUR);
      s.tick();
    }
    expect(s.document.stageStars.every((x) => x > 0)).toBe(true);
    expect(s.document.inventory).toEqual({ panawagan: 3 + 4, aralSmall: 2 + 2 + 3 + 3 });
    await s.suspend();
    const r = await repo(h.store).load();
    expect(r.status === 'loaded' && r.document).toEqual(s.document);
  });
});
