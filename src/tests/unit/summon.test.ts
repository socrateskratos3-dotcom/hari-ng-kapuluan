import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { HeroId, HeroRarity } from '../../content/heroes/roster';
import { chooseHero, heroJoined, setLeader, summonHeroes, summonPool, type SummonState } from '../../core/index';
import { G, fresh, harness, upgrade } from '../fixtures/game';

const POOL: HeroId[] = ['alon', 'lagud', 'salihah', 'agum', 'sulayman', 'lakandula', 'gabriela', 'kudarat', 'humabon', 'diego', 'lamang', 'humadapnon', 'labaw', 'bernardo', 'dagohoy', 'urduja', 'aliguyon', 'nurjana', 'taray', 'anwar', 'sumuroy', 'salamat', 'bantugan', 'handyong', 'tambuli', 'naimas', 'sikatuna', 'kalangitan', 'palaris', 'tuwaang', 'agyu', 'kuyag'];
const rich = (panawagan: number, summon: Partial<SummonState> = {}): SaveDocument => {
  const d = fresh();
  return { ...d, inventory: { ...d.inventory, panawagan }, summon: { ...d.summon, ...summon } };
};
const pull = (d: SaveDocument, n: number) => { const r = summonHeroes(G, d, n); if (!r.ok) throw new Error(r.code); return r; };
const rarityOf = (id: HeroId): HeroRarity => G.heroes.roster[id].rarity;

describe('summoning', () => {
  it('costs one token each, brings heroes who can lead, and turns copies into 10 fragments', () => {
    const d = rich(30);
    expect(POOL.some((id) => heroJoined(G.heroes, d, id))).toBe(false);
    const r = pull(pull(pull(d, 10).state, 10).state, 10);
    expect(r.state.inventory.panawagan).toBe(0);
    expect(r.state.summon.total).toBe(30);
    expect(r.state.summon.fragments).toBe((30 - r.state.summon.called.length) * 10);
    expect(setLeader(G, r.state, r.state.summon.called[0]!).ok).toBe(true);
    expect(setLeader(G, d, 'gabriela')).toMatchObject({ code: 'HERO_ABSENT' });
    expect(parseSaveDocument(r.state, G)).toEqual(r.state);
  });
  it('refuses without enough tokens or with a strange count', () => {
    expect(summonHeroes(G, rich(9), 10)).toEqual({ ok: false, code: 'NOT_ENOUGH_TOKENS' });
    for (const n of [0, 11, -1, 1.5, NaN]) expect(summonHeroes(G, rich(99), n)).toMatchObject({ code: 'INVALID_AMOUNT' });
  });
  it('follows the shown chances, evenly within a rarity', () => {
    expect(Object.values(G.summon.rates).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect((Object.keys(G.summon.rates) as HeroRarity[]).flatMap((r) => summonPool(G, r)).sort()).toEqual([...POOL].sort());
    // Each starts with cleared counters, so no guarantee takes part.
    const n = 40_000;
    const seen: Record<string, number> = {};
    let seed = 1;
    for (let i = 0; i < n; i++) { const r = pull(rich(1, { seed }), 1); seed = r.state.summon.seed; seen[r.called[0]!.id] = (seen[r.called[0]!.id] ?? 0) + 1 / n; }
    const share = (...ids: string[]): number => ids.reduce((a, id) => a + (seen[id] ?? 0), 0);
    expect(Math.abs(share('alon', 'lagud', 'salihah', 'agum', 'anwar', 'kuyag') - 0.6)).toBeLessThan(0.01);
    expect(Math.abs(share('sulayman', 'humabon', 'lamang', 'aliguyon', 'taray', 'salamat', 'naimas', 'sikatuna') - 0.28)).toBeLessThan(0.01);
    expect(Math.abs(share('lakandula', 'gabriela', 'diego', 'humadapnon', 'bernardo', 'dagohoy', 'urduja', 'sumuroy', 'handyong', 'tambuli', 'kalangitan', 'palaris', 'agyu') - 0.1)).toBeLessThan(0.007);
    expect(Math.abs(share('kudarat', 'labaw', 'nurjana', 'bantugan', 'tuwaang') - 0.02)).toBeLessThan(0.003);
    expect(Math.abs(share('alon') - 0.1)).toBeLessThan(0.01);
  });
  it('brings a Dakila or better within 20 and an Alamat within 80', () => {
    for (let seed = 0; seed < 300; seed++) {
      expect(['dakila', 'alamat']).toContain(rarityOf(pull(rich(1, { seed, sinceDakila: 19, sinceAlamat: 30, total: 30 }), 1).called[0]!.id));
      const r = pull(rich(1, { seed, sinceDakila: 5, sinceAlamat: 79, total: 79 }), 1);
      expect(rarityOf(r.called[0]!.id)).toBe('alamat');
      expect(r.state.summon).toMatchObject({ sinceDakila: 0, sinceAlamat: 0 });
    }
    let d = rich(999);
    let dakila = 0; let alamat = 0;
    for (let i = 0; i < 999; i++) {
      const r = pull(d, 1); d = r.state;
      const x = rarityOf(r.called[0]!.id);
      dakila = x === 'dakila' || x === 'alamat' ? 0 : dakila + 1; alamat = x === 'alamat' ? 0 : alamat + 1;
      expect(dakila).toBeLessThan(20); expect(alamat).toBeLessThan(80);
      expect(d.summon).toMatchObject({ sinceDakila: dakila, sinceAlamat: alamat });
    }
    expect(kingdomView(G, d).summon).toMatchObject({ dakilaIn: 20 - dakila, alamatIn: 80 - alamat });
  });
  it('lets the player choose one missing hero after 120, once', () => {
    const at = (total: number): SaveDocument => rich(0, { total, called: ['alon'], fragments: (total - 1) * 10 });
    expect(chooseHero(G, at(119), 'gabriela')).toEqual({ ok: false, code: 'CHOICE_LOCKED' });
    expect(chooseHero(G, at(120), 'alon')).toMatchObject({ code: 'HERO_ABSENT' });
    expect(chooseHero(G, at(120), 'habagat')).toMatchObject({ code: 'HERO_ABSENT' });
    const r = chooseHero(G, at(120), 'gabriela');
    if (!r.ok) throw new Error(r.code);
    expect(r.state.summon.called).toEqual(['alon', 'gabriela']);
    expect(chooseHero(G, r.state, 'kudarat')).toMatchObject({ code: 'CHOICE_LOCKED' });
    expect(parseSaveDocument(r.state, G)).toEqual(r.state);
  });
  it('is saved, so loading again cannot change who comes', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    const r = s.summon(2);
    if (!r.ok) throw new Error(r.code);
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document.summon).toEqual(s.document.summon);
    expect(again.document.inventory.panawagan).toBe(1);
  });
  it('upgrades v13 saves and refuses impossible values', () => {
    const d = fresh();
    const { summon: _s, ...rest } = d;
    const { bagwis, lapuLapu, marikit, habagat } = d.heroXp;
    expect(parseSaveDocument(upgrade({ ...rest, heroXp: { bagwis, lapuLapu, marikit, habagat } }, 13), G)).toEqual(d);
    for (const bad of [{ fragments: 10 }, { total: -1 }, { called: ['bagwis'], total: 1 }, { called: ['alon', 'alon'], total: 2 }, { sinceDakila: 20, sinceAlamat: 20, total: 20, fragments: 200 }, { choiceUsed: true }, { seed: -1 }]) {
      expect(() => parseSaveDocument({ ...d, summon: { ...d.summon, ...bad } }, G)).toThrow();
    }
  });
});
