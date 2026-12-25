import { describe, expect, it } from 'vitest';
import { buyLook, buyWithMarks, hangBanner, kingdomPower, looksOf, lookIds, productionBonuses, showLook } from '../../core/index';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { LookId } from '../../content/game/shop';
import { G, T0, fresh, harness } from '../fixtures/game';

const with_ = (perlas: number, s = fresh()): SaveDocument => ({ ...s, inventory: { ...s.inventory, perlas } });
const ok = <T extends { ok: boolean }>(r: T) => { if (!r.ok) throw new Error(JSON.stringify(r)); return (r as unknown as { state: SaveDocument }).state; };
const forSale = lookIds(G).filter((id) => G.shop.all[id].price !== null);

describe('the Perlas shop (SYS §4: cosmetics)', () => {
  it('has four of each kind, and two more in the supporter set', () => {
    const n = (k: string): number => Object.values(G.shop.all).filter((x) => x.kind === k).length;
    expect([n('frame'), n('banner'), n('decor'), n('flag')]).toEqual([5, 4, 4, 5]);
    expect(buyLook(G, with_(9999), 'frameAraw')).toEqual({ ok: false, code: 'NOT_READY' });
    // The flag of the Habagat Voyage is only earned.
    expect(buyLook(G, with_(9999), 'flagHabagat')).toEqual({ ok: false, code: 'NOT_READY' });
  });
  it('takes the price once and shows the look', () => {
    const s = ok(buyLook(G, with_(130), 'frameKabibe'));
    expect([s.inventory.perlas, s.looks]).toEqual([10, { owned: ['frameKabibe'], on: ['frameKabibe'] }]);
    expect(buyLook(G, s, 'frameKabibe')).toEqual({ ok: false, code: 'SOLD_OUT' });
    expect(buyLook(G, s, 'frameAlon')).toEqual({ ok: false, code: 'NOT_ENOUGH_PERLAS', amount: 170 });
    expect(buyLook(G, with_(9999), 'constructor' as LookId)).toEqual({ ok: false, code: 'NOT_READY' });
  });
  it('one frame and one banner at a time, but every decoration', () => {
    const s = forSale.reduce((x, id) => ok(buyLook(G, x, id)), with_(2570));
    expect(s.inventory.perlas).toBe(0);
    expect(s.looks!.on).toEqual(['frameAlab', 'bannerAgila', 'decorHardin', 'decorSulo', 'decorBangka', 'decorArko', 'flagLimbas']);
    const t = ok(showLook(G, ok(showLook(G, s, 'frameAlon', true)), 'decorSulo', false));
    expect(t.looks!.on).toEqual(['bannerAgila', 'decorHardin', 'decorBangka', 'decorArko', 'flagLimbas', 'frameAlon']);
    expect(t.looks!.owned).toHaveLength(15);
    expect(parseSaveDocument(t, G)).toEqual(t);
    expect(showLook(G, fresh(), 'frameAlon', true)).toEqual({ ok: false, code: 'NOT_READY' });
  });
  it('changes no strength and no production', () => {
    const s = forSale.reduce((x, id) => ok(buyLook(G, x, id)), with_(2570));
    expect(kingdomPower(G, s)).toBe(kingdomPower(G, fresh()));
    expect(productionBonuses(G, s, T0)).toEqual(productionBonuses(G, fresh(), T0));
  });
  it('a banner and the harvest banner take turns', () => {
    const own = { ...with_(500), banner: { owned: true, hung: true } };
    const a = ok(buyLook(G, own, 'bannerDagat'));
    expect(a.banner).toEqual({ owned: true, hung: false });
    const b = ok(hangBanner(G, a, true));
    expect([b.banner.hung, b.looks]).toEqual([true, { owned: ['bannerDagat'], on: [] }]);
    expect(ok(hangBanner(G, a, false)).looks!.on).toEqual(['bannerDagat']);
    expect(ok(buyLook(G, b, 'frameKabibe')).banner.hung).toBe(true);
    let s: SaveDocument = with_(100);
    while (s.sweep.dayIndex >= 0 && buyWithMarks(G, s, 'banner').ok === false && (buyWithMarks(G, s, 'banner') as { code: string }).code === 'FESTIVAL_CLOSED') s = { ...s, sweep: { ...s.sweep, dayIndex: s.sweep.dayIndex + 7 } };
    s = ok(buyLook(G, s, 'bannerDagat'));
    const rich = { ...s, festival: { ...s.festival, week: Math.floor((s.sweep.dayIndex + 3) / 7), marks: 9999, earned: 9999 } };
    const c = ok(buyWithMarks(G, rich, 'banner'));
    expect([c.banner, looksOf(c).on]).toEqual([{ owned: true, hung: true }, []]);
  });
});

describe('saves', () => {
  it('kingdoms without anything from the shop stay as they are', () => {
    expect('looks' in parseSaveDocument(fresh(), G)).toBe(false);
    expect(kingdomView(G, fresh()).shop.every((x) => !x.owned && !x.on)).toBe(true);
  });
  it('impossible looks are refused', () => {
    for (const looks of [null, {}, { owned: ['x'], on: [] }, { owned: ['frameAlon', 'frameAlon'], on: [] }, { owned: [], on: ['frameAlon'] }, { owned: ['frameAlon', 'frameAlab'], on: ['frameAlon', 'frameAlab'] }, { owned: ['bannerDagat', 'bannerAgila'], on: ['bannerDagat', 'bannerAgila'] }])
      expect(() => parseSaveDocument({ ...fresh(), looks }, G), JSON.stringify(looks)).toThrow();
    expect(() => parseSaveDocument({ ...fresh(), banner: { owned: true, hung: true }, looks: { owned: ['bannerDagat'], on: ['bannerDagat'] } }, G)).toThrow();
  });
  it('are kept with the game', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    (s as unknown as { doc: SaveDocument }).doc = with_(300, s.document);
    expect(s.buyLook('decorHardin')).toMatchObject({ ok: true });
    expect(s.showLook('decorHardin', false)).toMatchObject({ ok: true });
    const file = await s.exportSave();
    const t = h.make();
    await t.start();
    await t.importSave(file);
    expect([t.document.looks, t.document.inventory.perlas]).toEqual([{ owned: ['decorHardin'], on: [] }, 150]);
  });
});
