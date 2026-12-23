import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { HeroId } from '../../content/heroes/roster';
import { commanderFor, forgeWeapon, squadFor } from '../../core/index';
import { WEAPON } from '../../ui/weapon-text';
import { G, fresh, levels, rich, upgrade } from '../fixtures/game';

const W = G.weapons;
const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code ?? '');
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const ready = (pandayan = 10, bituin = 85): SaveDocument => {
  const d = levels(rich(fresh()), { kamalig: 10 });
  return { ...d, facilities: { ...d.facilities, pandayan }, inventory: { ...d.inventory, bituin }, economy: { ...d.economy, resources: { ...d.economy.resources, bakal: 9000, ginto: 9000 } } };
};
const at = (level: number): SaveDocument => ({ ...ready(), weapons: { ...ready().weapons, bagwis: level } });

describe('a hero’s own weapon', () => {
  it('is forged with star iron and resources, and then made stronger up to the last level', () => {
    let d = ready();
    for (let n = 1; n <= W.metal.length; n++) {
      const r = must(forgeWeapon(G, d, 'bagwis'));
      expect(r.level).toBe(n);
      expect(d.inventory.bituin - r.state.inventory.bituin).toBe(W.metal[n - 1]);
      expect(d.economy.resources.bakal - r.state.economy.resources.bakal).toBe(40 * n);
      d = r.state;
      expect(parseSaveDocument(JSON.parse(JSON.stringify(d)), G).weapons.bagwis).toBe(n);
    }
    expect(d.inventory.bituin).toBe(0);
    expect(code(forgeWeapon(G, d, 'bagwis'))).toBe('MAX_LEVEL');
  });
  it('needs the hero, a Pandayan of its level, the metal and the resources', () => {
    expect(code(forgeWeapon(G, ready(), 'kudarat'))).toBe('HERO_ABSENT');
    expect(code(forgeWeapon(G, ready(), 'nobody' as HeroId))).toBe('HERO_ABSENT');
    expect(forgeWeapon(G, ready(0), 'bagwis')).toMatchObject({ code: 'NEEDS_BUILDING', amount: 1 });
    expect(forgeWeapon(G, must(forgeWeapon(G, ready(1), 'bagwis')).state, 'bagwis')).toMatchObject({ code: 'NEEDS_BUILDING', amount: 2 });
    expect(forgeWeapon(G, ready(10, 3), 'bagwis')).toMatchObject({ code: 'NOT_ENOUGH_METAL', amount: 2 });
    const poor = ready();
    expect(forgeWeapon(G, { ...poor, economy: { ...poor.economy, resources: { ...poor.economy.resources, bakal: 0 } } }, 'bagwis')).toMatchObject({ code: 'NOT_ENOUGH_RESOURCES', missing: { bakal: 40 } });
  });
  it('raises both main attributes and the special skill of its own hero only', () => {
    const [a, b] = [commanderFor(G, at(0), 'bagwis').attributes, commanderFor(G, at(10), 'bagwis').attributes];
    expect([b.lakas - a.lakas, b.liksi - a.liksi, b.tatag - a.tatag].map((n) => Math.round(n * 1e6) / 1e6)).toEqual([20, 20, 0]);
    expect(squadFor(G, at(10), 'bagwis').strike!.rarityScale / squadFor(G, at(0), 'bagwis').strike!.rarityScale).toBeCloseTo(1.3);
    expect(commanderFor(G, at(10), 'marikit')).toEqual(commanderFor(G, at(0), 'marikit'));
  });
  it('is shown with its next level, and every hero has one with a name', () => {
    const w = kingdomView(G, at(1)).heroes.find((h) => h.id === 'bagwis')!.weapon;
    expect(w).toMatchObject({ level: 1, max: 10, bonus: 2, next: { bonus: 4, cost: { metal: 2, resources: { bakal: 80, ginto: 80 } }, refusal: null } });
    expect(w.next!.effect).toBeGreaterThan(w.effect);
    expect(Object.keys(WEAPON).sort()).toEqual(Object.keys(G.heroes.roster).sort());
    expect(new Set(Object.values(WEAPON).map((x) => x[0])).size).toBe(Object.keys(WEAPON).length);
  });
  it('saves: version 31 starts without weapons, and damaged ones are refused', () => {
    const d = fresh();
    const { weapons, ...old } = d;
    const { bituin, ...inventory } = d.inventory;
    expect(bituin).toBe(0);
    expect(parseSaveDocument(upgrade({ ...old, inventory }, 31), G)).toEqual(d);
    for (const bad of [{ ...weapons, bagwis: 11 }, { ...weapons, bagwis: -1 }, { ...weapons, bagwis: 0.5 }, { ...weapons, kudarat: 1 }, {}, null]) expect(() => parseSaveDocument({ ...d, weapons: bad }, G)).toThrow();
  });
});
