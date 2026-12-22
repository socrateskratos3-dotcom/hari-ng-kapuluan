import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { MissionId } from '../../content/game/missions';
import { cancelUpgrade, claimAll, claimChest, claimMission, countMission, fightStage, judge, nextResetUtcMs, productionPerHour, refreshDay, startTraining, startUpgrade, summonHeroes, useAral, type Outcome } from '../../core/index';
import { G, T0, army, fresh, harness, levels, repo, rich, upgrade, withTroops, won } from '../fixtures/game';

const ok = <X>(r: Outcome<SaveDocument, X>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const stocked = rich(withTroops(levels(fresh(), { bahayHari: 2, bulwagan: 1 }, 1), army(90, 90, 60)));
const base: SaveDocument = { ...stocked, economy: { ...stocked.economy, resources: { palay: 700, kahoy: 700, bakal: 700, ginto: 700, dangal: 50 } } };
const NONE = { palay: 0, kahoy: 0, bakal: 0, ginto: 0, dangal: 0, tahananTax: 0 };
/** A kingdom with exactly these missions today. */
const today = (ids: MissionId[], doneCount = 0, s: SaveDocument = base): SaveDocument => ({
  ...s, missions: { ...s.missions, chests: [], list: ids.map((id, i) => ({ id, progress: i < doneCount ? G.missions.pool[id].target : 0, claimed: false })) },
});
const FIVE: MissionId[] = ['collect', 'upgrade', 'train', 'win', 'hatol'];
const at = (s: SaveDocument, id: MissionId): number => s.missions.list.find((m) => m.id === id)?.progress ?? -1;
const day = (s: SaveDocument, days = 1): number => nextResetUtcMs(G, s.sweep) + (days - 1) * 86_400_000;

describe('daily missions', () => {
  it('begin at Kingdom 2 with five different missions the kingdom can do', () => {
    expect(refreshDay(G, fresh(), T0, 1).state.missions.list).toEqual([]);
    const seen = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const bare: SaveDocument = { ...levels(fresh(), { bahayHari: 2 }), missions: { list: [], chests: [], seed } };
      const ids = refreshDay(G, bare, T0, 1).state.missions.list.map((m) => m.id);
      expect([...ids].sort()).toEqual(['aral', 'collect', 'summon', 'upgrade', 'win']);
      const none: SaveDocument = { ...base, missions: { list: [], chests: [], seed } };
      const all = refreshDay(G, none, T0, 1).state;
      expect(new Set(all.missions.list.map((m) => m.id)).size).toBe(5);
      all.missions.list.forEach((m) => seen.add(m.id));
      expect(refreshDay(G, all, T0 + 1000, 1).state).toBe(all);
    }
    expect(seen.size).toBe(7);
  });
  it('count what the player really did, once each, up to the target', () => {
    let s = today(['upgrade', 'train', 'hatol', 'aral', 'summon'], 0, { ...base, inventory: { ...base.inventory, aralSmall: 9 }, court: { ...base.court, waiting: 1 } });
    s = ok(startUpgrade(G, s, 'palayan', T0));
    expect(at(ok(cancelUpgrade(G, s)), 'upgrade')).toBe(1);
    s = ok(startTraining(G, s, army(30), T0));
    expect(at(s, 'train')).toBe(30);
    expect(startTraining(G, s, army(30), T0).ok).toBe(false);
    expect(at(countMission(G, s, 'train', 60), 'train')).toBe(50);
    const p = G.court.petitions[0]!;
    s = ok(judge(G, s, p.id, p.options.findIndex((o) => !o.needs && !o.cost), T0));
    expect(at(s, 'hatol')).toBe(1);
    s = ok(useAral(G, s, 'bagwis', 3));
    expect(at(s, 'aral')).toBe(1);
    s = ok(summonHeroes(G, s, 2));
    expect(at(s, 'summon')).toBe(1);
  });
  it('count victories, not defeats', () => {
    const s = today(FIVE, 0, { ...base, stageStars: won(3) });
    const order = { stage: 1, formation: 'hanay' as const };
    expect(at(ok(fightStage(G, s, { ...order, troops: army(80, 80, 40) }, T0)), 'win')).toBe(1);
    expect(at(ok(fightStage(G, s, { ...order, troops: army(1) }, T0)), 'win')).toBe(0);
  });
  it('count harvested Palay before food, and only what fits in storage', () => {
    const s = today(FIVE);
    const hour = settleKingdom(s, T0 + 3_600_000, G, { ...NONE } as never).document;
    expect(at(hour, 'collect')).toBeCloseTo(productionPerHour(G.economy, s.economy, { ...NONE } as never).palay, 6);
    const cap = kingdomView(G, s).resources.find((r) => r.id === 'palay')!.cap;
    const full = today(FIVE, 0, { ...withTroops(base, army()), economy: { ...base.economy, troops: 0, population: 50, resources: { ...base.economy.resources, palay: cap } } });
    const kept = at(settleKingdom(full, T0 + 3_600_000, G, { ...NONE } as never).document, 'collect');
    expect(kept).toBeGreaterThan(0);
    expect(kept).toBeLessThan(productionPerHour(G.economy, full.economy, { ...NONE } as never).palay * 0.6);
  });
  it('give 20 points when claimed, and open each chest once', () => {
    let s = today(FIVE, 3);
    expect(claimMission(G, s, 'win')).toEqual({ ok: false, code: 'NOT_READY' });
    expect(claimChest(G, s, 20)).toEqual({ ok: false, code: 'NOT_READY' });
    s = ok(claimMission(G, s, 'collect'));
    expect(claimMission(G, s, 'collect')).toMatchObject({ code: 'NOT_READY' });
    const r = claimChest(G, s, 20);
    if (!r.ok) throw new Error(r.code);
    expect(r.state.inventory.aralMedium).toBe(1);
    expect(r.state.economy.resources.ginto).toBe(s.economy.resources.ginto + 200);
    expect(claimChest(G, r.state, 20)).toMatchObject({ code: 'NOT_READY' });
    expect(claimChest(G, r.state, 21)).toMatchObject({ code: 'NOT_READY' });
    const all = claimAll(G, r.state);
    if (!all.ok) throw new Error(all.code);
    expect(all).toMatchObject({ chests: 2, granted: { resources: { palay: 100 }, items: { husay: 2, panawagan: 1 } } });
    expect(claimAll(G, all.state)).toMatchObject({ code: 'NOT_READY' });
    expect(parseSaveDocument(all.state, G)).toEqual(all.state);
  });
  it('give two tokens for a full day and respect the token limit', () => {
    const s = today(FIVE, 5);
    expect(ok(claimAll(G, s)).inventory).toMatchObject({ panawagan: s.inventory.panawagan + 2, aralMedium: 1, aralLarge: 1, husay: 2, perlas: 20 });
    expect(ok(claimAll(G, { ...s, inventory: { ...s.inventory, panawagan: 998 } })).inventory.panawagan).toBe(999);
  });
  it('pay what was owed once at the reset, drop the rest, and draw a new set', () => {
    const s = today(FIVE, 3);
    const r = refreshDay(G, s, day(s), 1);
    expect(r.owed).toMatchObject({ items: { panawagan: 1, aralMedium: 1 } });
    expect(r.state.inventory.panawagan).toBe(s.inventory.panawagan + 1);
    expect(r.state.missions.list.every((m) => m.progress === 0 && !m.claimed)).toBe(true);
    expect(refreshDay(G, r.state, day(s), 1)).toEqual({ state: r.state, owed: null });
    const week = refreshDay(G, s, day(s, 7), 1);
    expect(week.state.inventory).toEqual(r.state.inventory);
    expect(refreshDay(G, today(FIVE), day(s), 1).owed).toBeNull();
  });
  it('tell a returning player about chests given at the reset', async () => {
    const h = harness();
    await repo(h.store).save(today(FIVE, 3));
    h.time.pass(26 * 3_600_000);
    const s = h.make();
    await s.start();
    expect(s.takeWelcomeBack()?.owed?.items.panawagan).toBe(1);
    expect(s.document.inventory.panawagan).toBe(4);
    expect(s.claimAll()).toMatchObject({ code: 'NOT_READY' });
  });
  it('upgrades v14 saves and refuses impossible values', () => {
    const d = fresh();
    const { missions: _m, heroStars: _h, ...rest } = d;
    expect(parseSaveDocument(upgrade({ ...rest, inventory: { panawagan: 3, aralSmall: 0 } }, 14), G)).toEqual(d);
    const s = today(FIVE, 1);
    const list = s.missions.list;
    for (const bad of [{ list: list.slice(1) }, { list: [...list.slice(1), list[1]] }, { chests: [20] }, { list: list.map((m) => ({ ...m, claimed: true })) }, { list: list.map((m) => ({ ...m, progress: 9999 })) }, { list: list.map((m) => ({ ...m, id: 'trade' })) }, { seed: 1.5 }]) {
      expect(() => parseSaveDocument({ ...s, missions: { ...s.missions, ...bad } }, G)).toThrow();
    }
  });
});
