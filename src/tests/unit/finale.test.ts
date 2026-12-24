import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { endingFor, factionIds, fightStage, firstClearReward, holdCouncil, isAllied, type Ties } from '../../core/index';
import { G, T0, army, fresh, levels, upgrade, withTroops, won, seasoned } from '../fixtures/game';

const stars = (n: number): number[] => won(...Array<number>(n).fill(1));
const at = (n: number, kl = 8): SaveDocument => ({ ...withTroops(levels(fresh(), { bahayHari: kl, kamalig: 5 }, kl), army(300, 300)), stageStars: stars(n) });
const allied = (d: SaveDocument, n: number): SaveDocument => ({
  ...d, ties: Object.fromEntries(factionIds(G).map((f, i) => [f, i < n ? { ...d.ties[f], ugnayan: 60, pact: true } : d.ties[f]])) as unknown as Ties,
});

describe('Chapter 4', () => {
  it('opens at Kingdom Level 7 after Stage 15', () => {
    const order = { stage: 16, troops: army(200, 200), formation: 'hanay' as const };
    expect(fightStage(G, at(15, 6), order, T0)).toEqual({ ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: 7 });
    expect(fightStage(G, at(15, 7), order, T0).ok).toBe(true);
    expect(fightStage(G, at(14, 7), order, T0)).toMatchObject({ code: 'STAGE_LOCKED' });
    expect(firstClearReward(G, 20)).toMatchObject({ panawagan: 10, resources: { palay: 560, kahoy: 560, ginto: 680 }, aralSmall: 8 });
  });
  it('is added to older saves, not yet won, with no ending', () => {
    const { ending: _e, ...old } = at(15);
    expect(parseSaveDocument(upgrade(old, 22), G)).toEqual(seasoned(at(15)));
  });
});

describe('the ending (SYS §19)', () => {
  it('depends only on the number of allies', () => {
    expect([0, 1, 2, 3, 4, 5].map((n) => endingFor(G, n))).toEqual(['council', 'arms', 'arms', 'consensus', 'consensus', 'consensus']);
  });
  it('waits until the last stage is won, and comes only once', () => {
    expect(holdCouncil(G, at(19))).toEqual({ ok: false, code: 'CHOICE_LOCKED' });
    expect(kingdomView(G, at(19)).finale).toBeNull();
    for (const [n, id] of [[0, 'council'], [2, 'arms'], [3, 'consensus']] as const) {
      const d = allied(at(20), n);
      expect(factionIds(G).filter((f) => isAllied(G, d, f))).toHaveLength(n);
      expect(kingdomView(G, d).finale).toMatchObject({ next: id, ending: null, needed: 3 });
      const r = holdCouncil(G, d);
      if (!r.ok) throw new Error(r.code);
      expect(r.ending).toEqual({ id, allies: factionIds(G).slice(0, n) });
      expect({ ...r.state, ending: null }).toEqual(d); // the ending changes nothing else
      expect(holdCouncil(G, r.state)).toMatchObject({ code: 'CHOICE_LOCKED' });
    }
  });
  it('is checked in saves', () => {
    const d = at(20);
    const e = (ending: unknown, n = 20) => (): unknown => parseSaveDocument({ ...at(n), ending }, G);
    expect(parseSaveDocument({ ...d, ending: { id: 'arms', allies: ['ilaya'] } }, G).ending).toEqual({ id: 'arms', allies: ['ilaya'] });
    expect(e({ id: 'council', allies: [] }, 19)).toThrow();
    expect(e({ id: 'consensus', allies: ['ilaya'] })).toThrow();
    expect(e({ id: 'arms', allies: ['ilaya', 'ilaya'] })).toThrow();
    expect(e({ id: 'arms', allies: ['nobody'] })).toThrow();
    expect(e(undefined)).toThrow();
  });
});
