import { describe, expect, it } from 'vitest';
import { deliverPack, isStore, kingdomPower, packIds, packRefusal, productionBonuses, setStoreLimit, storeOf, storeSpent } from '../../core/index';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import type { PackId } from '../../content/game/store';
import { G, T0, fresh } from '../fixtures/game';

const DAY = 86_400_000;
const ok = <T extends { ok: boolean }>(r: T) => { if (!r.ok) throw new Error(JSON.stringify(r)); return (r as unknown as { state: SaveDocument }).state; };

describe('packs for real money (SYS §28)', () => {
  it('never sell strength, and bigger packs are better value', () => {
    for (const id of packIds(G)) {
      const s = ok(deliverPack(G, fresh(), id, 'a', T0));
      expect([kingdomPower(G, s), productionBonuses(G, s, T0)]).toEqual([kingdomPower(G, fresh()), productionBonuses(G, fresh(), T0)]);
      const { inventory: { perlas }, looks: _, store: __, ...rest } = s;
      const { inventory: before, looks: _l, store: __s, ...same } = fresh();
      expect(rest).toEqual(same);
      expect(perlas).toBe(before.perlas + G.store.packs[id].perlas);
    }
    const value = (['supot', 'kabibe', 'baul'] as const).map((id) => G.store.packs[id].perlas / G.store.packs[id].php);
    expect(value).toEqual([...value].sort((a, b) => a - b));
  });
  it('delivers one payment only once', () => {
    const s = ok(deliverPack(G, fresh(), 'supot', 'pay-1', T0));
    expect(ok(deliverPack(G, s, 'supot', 'pay-1', T0 + 5))).toBe(s);
    const t = ok(deliverPack(G, s, 'supot', 'pay-2', T0 + 5));
    expect([t.inventory.perlas - fresh().inventory.perlas, storeOf(G, t).orders.length, storeSpent(G, t, T0 + 5)]).toEqual([200, 2, 98]);
    expect(deliverPack(G, s, 'constructor' as PackId, 'x', T0).ok).toBe(false);
    expect(deliverPack(G, s, 'supot', '', T0).ok).toBe(false);
  });
  it('gives the supporter set once, and wears it at once', () => {
    const s = ok(deliverPack(G, fresh(), 'araw', 'p', T0));
    expect(s.looks).toEqual({ owned: ['frameAraw', 'flagAraw'], on: ['frameAraw', 'flagAraw'] });
    expect(packRefusal(G, s, 'araw', T0)).toEqual({ ok: false, code: 'SOLD_OUT' });
    // A second payment that came through anyway still gives its Perlas and keeps the save valid.
    const t = ok(deliverPack(G, s, 'araw', 'q', T0));
    expect(t.looks).toEqual(s.looks);
    expect(parseSaveDocument(JSON.parse(JSON.stringify(t)), G)).toEqual(t);
  });
  it('stops at the spending limit, which opens again after 30 days', () => {
    expect(setStoreLimit(G, fresh(), 5).ok).toBe(false);
    let s = ok(setStoreLimit(G, fresh(), 300));
    s = ok(deliverPack(G, s, 'araw', 'a', T0));
    expect(packRefusal(G, s, 'kabibe', T0 + DAY)).toEqual({ ok: false, code: 'OVER_LIMIT', amount: 101 });
    expect(packRefusal(G, s, 'supot', T0 + DAY)).toBeNull();
    expect(packRefusal(G, s, 'kabibe', T0 + 30 * DAY)).toBeNull();
    // Money that already moved is always honored.
    expect(deliverPack(G, s, 'baul', 'b', T0 + DAY).ok).toBe(true);
  });
  it('checks what a save says', () => {
    const o = { id: 'a', pack: 'supot', php: 49, atUtcMs: T0 };
    expect(isStore(G, { orders: [o], limit: 1000 })).toBe(true);
    for (const bad of [null, {}, { orders: [o, o], limit: 1000 }, { orders: [o], limit: 7 }, { orders: [{ ...o, pack: 'x' }], limit: 300 }, { orders: [{ ...o, php: -1 }], limit: 300 }, { orders: [null], limit: 300 }, { orders: [{ ...o, id: '' }], limit: 300 }]) expect(isStore(G, bad)).toBe(false);
  });
});
