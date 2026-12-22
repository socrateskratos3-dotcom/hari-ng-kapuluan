import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { GearRarity, GearSlot } from '../../content/game/gear';
import {
  appoint, armyCap, commanderFor, craftCost, craftGear, discardGear, dropGear, fightStage, gearStats, improveCost, improveGear, newGear, playerSide, startUpgrade, wearGear, xpAt, type GearItem, type Outcome,
} from '../../core/index';
import { G, T0, army, fresh, levels, rich, upgrade, withTroops, won } from '../fixtures/game';

const must = <X>(r: Outcome<SaveDocument, X>): { state: SaveDocument } & X => { if (!r.ok) throw new Error(r.code); return r; };
const code = (r: Outcome<SaveDocument, unknown>): string => (r.ok ? 'ok' : r.code);
const smithy = (level: number, d = fresh()): SaveDocument => { const s = rich(levels(d, { bahayHari: 8, kamalig: 5 }, 3)); return { ...s, facilities: { ...s.facilities, pandayan: level } }; };
const item = (id: number, slot: GearSlot, rarity: GearRarity = 'karaniwan', over: Partial<GearItem> = {}): GearItem => ({ id, slot, rarity, minor: 'liksi', level: 0, hero: null, ...over });
const having = (d: SaveDocument, ...items: GearItem[]): SaveDocument => ({ ...d, gear: { ...d.gear, items, nextId: 99 } });

describe('making equipment', () => {
  it('needs the Pandayan level and the full cost', () => {
    expect(craftGear(G, smithy(0), 'sandata', 'karaniwan')).toMatchObject({ code: 'NEEDS_BUILDING', building: 'pandayan', amount: 1 });
    expect(craftGear(G, smithy(3), 'sandata', 'bihira')).toMatchObject({ code: 'NEEDS_BUILDING', amount: 4 });
    expect(craftGear(G, smithy(7), 'alahas', 'dakila')).toMatchObject({ code: 'NEEDS_BUILDING', amount: 8 });
    const r = must(craftGear(G, smithy(4), 'panangga', 'bihira'));
    expect(r.state.economy.resources).toMatchObject({ bakal: 1350, kahoy: 1420, ginto: 1380 });
    expect(r.item).toMatchObject({ id: 1, slot: 'panangga', rarity: 'bihira', level: 0, hero: null });
    expect(r.item.minor).not.toBe('tatag');
    expect(parseSaveDocument(r.state, G)).toEqual(r.state);
    const poor = { ...smithy(1), economy: { ...smithy(1).economy, resources: { palay: 0, kahoy: 30, bakal: 39, ginto: 0, dangal: 0 } } };
    expect(craftGear(G, poor, 'sandata', 'karaniwan')).toMatchObject({ code: 'NOT_ENOUGH_RESOURCES', missing: { bakal: 1 } });
    expect(code(craftGear(G, smithy(8), 'toString' as never, 'dakila'))).toBe('NO_ITEM');
    expect(code(craftGear(G, smithy(8), 'sandata', 'alamat' as never))).toBe('NO_ITEM');
  });
  it('gives the same item for the same save and stops at a full store', () => {
    expect(must(craftGear(G, smithy(1), 'sandata', 'karaniwan'))).toEqual(must(craftGear(G, smithy(1), 'sandata', 'karaniwan')));
    let s = smithy(1);
    const minors = new Set<string>();
    for (let i = 0; i < 30; i++) { const r = must(craftGear(G, s, 'sandata', 'karaniwan')); minors.add(r.item.minor); s = rich(r.state); }
    expect([...minors].sort()).toEqual(['liksi', 'pamumuno', 'talino', 'tatag']);
    const full = having(smithy(1), ...Array.from({ length: 100 }, (_, i) => item(i, 'sandata')));
    expect(code(craftGear(G, full, 'sandata', 'karaniwan'))).toBe('GEAR_FULL');
  });
  it('is cheaper with a hero at the Pandayan, a smith most of all', () => {
    const base = smithy(4, fresh({ summon: { ...fresh().summon, called: ['lagud'], total: 1, sinceDakila: 1, sinceAlamat: 1 } }));
    expect(craftCost(G, base, 'bihira')).toEqual({ bakal: 150, kahoy: 80, ginto: 120 });
    const at = (id: 'lagud' | 'bagwis') => must(appoint(G, base, 'pandayan', id, T0)).state;
    expect(craftCost(G, at('lagud'), 'bihira')).toEqual({ bakal: 144, kahoy: 77, ginto: 115 }); // 4.575%
    expect(craftCost(G, at('bagwis'), 'bihira')).toEqual({ bakal: 148, kahoy: 79, ginto: 119 }); // 1.525%
  });
});

describe('improving equipment', () => {
  it('adds 12% a level for Bakal and Ginto, up to level 10', () => {
    expect(gearStats(G, { rarity: 'dakila', level: 10 }).main).toBeCloseTo(35.2, 9);
    expect(gearStats(G, { rarity: 'karaniwan', level: 1 }).minor).toBeCloseTo(2.24, 9);
    expect(improveCost(G, { rarity: 'karaniwan', level: 0 })).toEqual({ bakal: 15, ginto: 10 });
    expect(improveCost(G, { rarity: 'dakila', level: 9 })).toEqual({ bakal: 600, ginto: 400 });
    const r = must(improveGear(G, having(smithy(1), item(1, 'sandata', 'bihira', { level: 2 })), 1));
    expect(r.level).toBe(3);
    expect(r.state.economy.resources).toMatchObject({ bakal: 1410, ginto: 1440 });
    expect(code(improveGear(G, having(smithy(1), item(1, 'sandata', 'bihira', { level: 10 })), 1))).toBe('MAX_LEVEL');
    expect(code(improveGear(G, having(smithy(0), item(1, 'sandata')), 1))).toBe('NEEDS_BUILDING');
    expect(code(improveGear(G, smithy(1), 1))).toBe('NO_ITEM');
  });
});

describe('wearing equipment', () => {
  const two = having({ ...smithy(1), stageStars: won(3) }, item(1, 'sandata'), item(2, 'sandata', 'bihira'), item(3, 'kasuotan'));
  it('keeps one item in each place and moves items between heroes', () => {
    let s = must(wearGear(G, two, 1, 'bagwis')).state;
    s = must(wearGear(G, s, 2, 'bagwis')).state;
    expect(s.gear.items.map((i) => i.hero)).toEqual([null, 'bagwis', null]);
    s = must(wearGear(G, s, 2, 'lapuLapu')).state;
    s = must(wearGear(G, s, 3, 'lapuLapu')).state;
    expect(s.gear.items.map((i) => i.hero)).toEqual([null, 'lapuLapu', 'lapuLapu']);
    expect(parseSaveDocument(s, G)).toEqual(s);
    expect(must(wearGear(G, s, 2, null)).state.gear.items[1]!.hero).toBeNull();
    expect(code(wearGear(G, two, 1, 'gabriela'))).toBe('HERO_ABSENT');
    expect(code(wearGear(G, two, 9, 'bagwis'))).toBe('NO_ITEM');
  });
  it('raises attributes after stars, and a garment lets the leader command more troops', () => {
    const plain = commanderFor(G, two, 'bagwis').attributes;
    const s = must(wearGear(G, must(wearGear(G, two, 2, 'bagwis')).state, 3, 'bagwis')).state;
    const worn = commanderFor(G, s, 'bagwis').attributes;
    expect(worn.lakas - plain.lakas).toBeCloseTo(10, 9);
    expect(worn.liksi - plain.liksi).toBeCloseTo(6, 9);
    expect(worn.tatag).toBe(plain.tatag);
    expect(armyCap(G, s) - armyCap(G, two)).toBe(30);
    expect(playerSide(G, s, { stage: 1, troops: army(10), formation: 'hanay' }, T0).commander).toEqual(worn);
  });
  it('is 10% stronger for a leading smith with Armas, not for a lieutenant', () => {
    const called = { ...fresh().summon, called: ['lagud' as const], total: 1, sinceDakila: 1, sinceAlamat: 1 };
    const s = having({ ...smithy(1), summon: called, heroXp: { ...fresh().heroXp, lagud: xpAt(G, 20) } }, item(1, 'sandata', 'bihira', { hero: 'lagud' }));
    const bare = commanderFor(G, having(s), 'lagud').attributes.lakas;
    expect(commanderFor(G, s, 'lagud').attributes.lakas - bare).toBeCloseTo(10, 9);
    expect(commanderFor(G, { ...s, leader: 'lagud' }, 'lagud').attributes.lakas - bare).toBeCloseTo(11, 9);
    expect(commanderFor(G, { ...s, leader: 'lagud', heroSkills: { ...s.heroSkills, lagud: { active: 1, passive: 1, command: 5 } } }, 'lagud').attributes.lakas - bare).toBeCloseTo(11.6, 9);
  });
  it('must come off before it can be discarded', () => {
    expect(code(discardGear(must(wearGear(G, two, 1, 'bagwis')).state, 1))).toBe('NO_ITEM');
    expect(must(discardGear(two, 1)).state.gear.items.map((i) => i.id)).toEqual([2, 3]);
  });
});

describe('finding equipment', () => {
  it('follows the 30% and 8% chances and never brings a Dakila', () => {
    const seen: Record<string, number> = { none: 0, karaniwan: 0, bihira: 0, dakila: 0 };
    let s = fresh();
    for (let i = 0; i < 4000; i++) { const r = dropGear(G, s); seen[r.item?.rarity ?? 'none']!++; s = { ...r.state, gear: { ...r.state.gear, items: [] } }; }
    expect(seen.karaniwan! / 4000).toBeCloseTo(0.3, 1);
    expect(seen.bihira! / 4000).toBeGreaterThan(0.06);
    expect(seen.bihira! / 4000).toBeLessThan(0.1);
    expect(seen.dakila).toBe(0);
  });
  it('comes only with a first win', () => {
    const lucky = Array.from({ length: 50 }, (_, seed) => ({ ...fresh().gear, seed })).find((gear) => dropGear(G, { ...fresh(), gear }).item)!;
    const s = { ...withTroops(levels(fresh(), {}, 1), army(80, 80)), gear: lucky };
    const order = { stage: 1, troops: army(80, 80), formation: 'hanay' as const };
    const first = must(fightStage(G, s, order, T0));
    expect(first.report.found).toEqual(first.state.gear.items[0]);
    expect(parseSaveDocument(first.state, G)).toEqual(first.state);
    const again = must(fightStage(G, { ...first.state, ...withTroops(first.state, army(80, 80)), gear: lucky }, order, T0));
    expect(again.report.found).toBeNull();
    expect(must(fightStage(G, { ...s, ...withTroops(s, army(1)) }, { ...order, troops: army(1) }, T0)).report.found).toBeNull();
  });
});

describe('equipment in the save, missions and view', () => {
  it('counts making and improving as a daily mission', () => {
    const list = [{ id: 'gear' as const, progress: 0, claimed: false }];
    const s = { ...smithy(1), missions: { ...fresh().missions, list } };
    expect(must(craftGear(G, s, 'sandata', 'karaniwan')).state.missions.list[0]!.progress).toBe(1);
    expect(must(improveGear(G, having(s, item(1, 'alahas')), 1)).state.missions.list[0]!.progress).toBe(1);
  });
  it('upgrades v16 saves and refuses impossible items', () => {
    const { gear: _g, ...rest } = fresh();
    expect(parseSaveDocument(upgrade(rest, 16), G)).toEqual(fresh());
    const worn = item(1, 'sandata', 'bihira', { hero: 'bagwis' });
    expect(() => parseSaveDocument(having(fresh(), worn), G)).not.toThrow();
    for (const bad of [[worn, { ...worn, id: 2 }], [item(1, 'sandata'), item(1, 'alahas')], [item(1, 'sandata', 'karaniwan', { level: 11 })], [item(1, 'sandata', 'alamat' as never)],
      [item(1, 'sandata', 'karaniwan', { minor: 'lakas' })], [item(99, 'sandata')], [item(1, 'sandata', 'karaniwan', { hero: 'kudarat' })], [item(1, 'toString' as never)]]) {
      expect(() => parseSaveDocument(having(fresh(), ...bad), G)).toThrow();
    }
  });
  it('shows costs, the next level and why something cannot be made', () => {
    const v = kingdomView(G, having(smithy(1), item(1, 'kasuotan', 'karaniwan', { minor: 'talino' }))).gear;
    expect(v.craft.map((c) => c.refusal?.code ?? 'ok')).toEqual(['ok', 'NEEDS_BUILDING', 'NEEDS_BUILDING']);
    expect(v.items[0]).toMatchObject({ main: ['pamumuno', 6], minor: ['talino', 2], cost: { bakal: 15, ginto: 10 }, refusal: null });
    expect(v.items[0]!.next!.main).toBeCloseTo(6.72, 9);
    expect(newGear(42)).toEqual(fresh().gear);
    expect(code(startUpgrade(G, smithy(1), 'pandayan', T0))).toBe('ok');
  });
});
