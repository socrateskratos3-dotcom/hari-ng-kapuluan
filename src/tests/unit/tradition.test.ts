import { expect, it } from 'vitest';
import { chooseTradition, productionBonuses } from '../../core/index';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { FactionId } from '../../content/game/diplomacy';
import { TRADITION } from '../../ui/tradition-text';
import { G, T0, fresh, rich } from '../fixtures/game';

const ids = Object.keys(G.tradition.raises) as FactionId[];
it('a founding tradition is chosen once, raises one thing, and stays (SYS §3)', () => {
  const s = rich(fresh());
  const plain = productionBonuses(G, s, T0);
  for (const id of ids) {
    const r = chooseTradition(G, s, id);
    if (!r.ok) throw new Error(r.code);
    const got = productionBonuses(G, r.state, T0);
    for (const k of Object.keys(plain) as (keyof typeof plain)[]) expect(got[k]! - plain[k]!).toBeCloseTo(k === G.tradition.raises[id] ? 0.08 : 0, 9);
    expect(r.state.ties[id].ugnayan).toBe(s.ties[id].ugnayan + 10);
    expect(chooseTradition(G, r.state, ids.find((x) => x !== id)!).ok).toBe(false);
    expect(parseSaveDocument(JSON.parse(JSON.stringify(r.state)), G)).toEqual(r.state);
    expect(TRADITION[id].every((x) => x.length > 0)).toBe(true);
  }
  expect(new Set(Object.values(G.tradition.raises)).size).toBe(5);
  expect(kingdomView(G, s).tradition.id).toBeNull();
});
it('refuses an unknown one', () => {
  expect(chooseTradition(G, fresh(), 'constructor' as FactionId).ok).toBe(false);
  expect(() => parseSaveDocument({ ...fresh(), tradition: 'moon' } as unknown as SaveDocument, G)).toThrow();
});
