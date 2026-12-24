import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { careFor, commanderFor, companionIds, companionLevel, growthAt, walkBeside, welcomeCompanion } from '../../core/index';
import { ANIMAL } from '../../ui/animal-text';
import { G, fresh, levels } from '../fixtures/game';

const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code ?? '');
const doc = (d: unknown): SaveDocument => d as SaveDocument;
const home = (kl = 9): SaveDocument => { const d = levels(fresh(), { bahayHari: kl, kamalig: 6 }); return doc({ ...d, economy: { ...d.economy, resources: { ...d.economy.resources, palay: 1000 } } }); };
const got = <T>(r: { ok: boolean; state?: T }): T => { if (!r.ok) throw new Error(JSON.stringify(r)); return r.state as T; };
const nextDay = (d: SaveDocument): SaveDocument => doc({ ...d, sweep: { ...d.sweep, dayIndex: d.sweep.dayIndex + 1 } });

describe('the king’s animals', () => {
  it('have names, tales and a level at which they come', () => {
    expect(Object.keys(ANIMAL).sort()).toEqual([...companionIds(G)].sort());
    for (const t of Object.values(ANIMAL)) { expect(t.ate.length).toBeGreaterThan(2); expect(t.played.length).toBeGreaterThan(2); }
  });
  it('come once, when the kingdom is big enough', () => {
    expect(code(welcomeCompanion(G, home(1), 'tiyaga'))).toBe('NEEDS_KINGDOM_LEVEL');
    const d = got(welcomeCompanion(G, home(2), 'tiyaga'));
    expect(d.companions?.tiyaga).toEqual({ growth: 0, fed: null, played: null, hero: null });
    expect(code(welcomeCompanion(G, d, 'tiyaga'))).toBe('NOT_READY');
    expect(code(welcomeCompanion(G, d, 'toString' as 'tiyaga'))).toBe('NOT_READY');
  });
  it('eat and play once a day, and a meal costs palay', () => {
    const d = got(welcomeCompanion(G, home(), 'tiyaga'));
    expect(code(careFor(G, home(), 'tiyaga', 'fed'))).toBe('NOT_READY');
    const fed = got(careFor(G, d, 'tiyaga', 'fed'));
    expect(d.economy.resources.palay - fed.economy.resources.palay).toBe(30);
    expect(code(careFor(G, fed, 'tiyaga', 'fed'))).toBe('CARED_TODAY');
    const r = careFor(G, fed, 'tiyaga', 'played');
    expect(r).toMatchObject({ ok: true, level: 2, rose: true });
    expect(code(careFor(G, nextDay(got(r)), 'tiyaga', 'fed'))).toBe('ok');
    const poor = doc({ ...d, economy: { ...d.economy, resources: { ...d.economy.resources, palay: 10 } } });
    expect(code(careFor(G, poor, 'tiyaga', 'fed'))).toBe('NOT_ENOUGH_RESOURCES');
  });
  it('grow up to the highest level in 45 days, and never further', () => {
    expect(companionLevel(G, growthAt(G, 5) - 1)).toBe(4);
    let d = got(welcomeCompanion(G, home(), 'mulat'));
    let days = 0;
    for (; companionLevel(G, d.companions!.mulat!.growth) < 10; days += 1) { d = nextDay(got(careFor(G, got(careFor(G, doc({ ...d, economy: home().economy }), 'mulat', 'fed')), 'mulat', 'played'))); }
    expect(days).toBe(45);
    expect(code(careFor(G, d, 'mulat', 'played'))).toBe('MAX_LEVEL');
  });
  it('make one hero stronger in one attribute, one animal for each hero', () => {
    let d = got(welcomeCompanion(G, got(welcomeCompanion(G, home(), 'tiyaga')), 'mulat'));
    d = doc({ ...d, companions: { ...d.companions, tiyaga: { ...d.companions!.tiyaga!, growth: growthAt(G, 4) } } });
    const bare = commanderFor(G, d, 'bagwis').attributes;
    expect(code(walkBeside(G, d, 'tiyaga', 'gabriela'))).toBe('HERO_ABSENT');
    d = got(walkBeside(G, d, 'tiyaga', 'bagwis'));
    expect(commanderFor(G, d, 'bagwis').attributes).toEqual({ ...bare, tatag: bare.tatag + 8 });
    const other = got(walkBeside(G, d, 'mulat', 'bagwis'));
    expect([other.companions!.tiyaga!.hero, other.companions!.mulat!.hero]).toEqual([null, 'bagwis']);
    expect(got(walkBeside(G, d, 'tiyaga', null)).companions!.tiyaga!.hero).toBeNull();
  });
  it('help with every attribute, and the last three come to larger kingdoms', () => {
    expect(new Set(companionIds(G).map((id) => G.companions.all[id].attribute)).size).toBe(5);
    for (const [id, kl, k] of [['pilyo', 7, 'liksi'], ['payapa', 8, 'tatag'], ['tanaw', 9, 'pamumuno']] as const) {
      expect(code(welcomeCompanion(G, home(kl - 1), id))).toBe('NEEDS_KINGDOM_LEVEL');
      const d = got(walkBeside(G, got(welcomeCompanion(G, home(kl), id)), id, 'bagwis'));
      expect(commanderFor(G, d, 'bagwis').attributes[k] - commanderFor(G, home(kl), 'bagwis').attributes[k]).toBeCloseTo(2);
      expect(parseSaveDocument(d, G).companions).toEqual(d.companions);
      expect(() => parseSaveDocument(doc(levels(d, { bahayHari: kl - 1 })), G)).toThrow();
    }
  });
  it('are kept in the save, and made-up ones are refused', () => {
    expect(() => parseSaveDocument(fresh(), G)).not.toThrow();
    const d = got(walkBeside(G, got(welcomeCompanion(G, home(), 'tiyaga')), 'tiyaga', 'bagwis'));
    const c = d.companions!.tiyaga!;
    expect(parseSaveDocument(d, G).companions).toEqual(d.companions);
    for (const bad of [{ dragon: c }, { tiyaga: { ...c, growth: 136 } }, { tiyaga: { ...c, growth: 1.5 } }, { tiyaga: { ...c, hero: 'gabriela' } }, { tiyaga: { ...c, fed: 'x' } }, { tiyaga: c, mulat: c }, [], null]) expect(() => parseSaveDocument(doc({ ...d, companions: bad }), G), JSON.stringify(bad)).toThrow();
    expect(() => parseSaveDocument(doc({ ...levels(d, { bahayHari: 1 }) }), G)).toThrow();
  });
  it('are shown as they are', () => {
    expect(kingdomView(G, home(4)).companions.map((a) => [a.here, a.canCome])).toEqual([[false, true], [false, true], [false, false], [false, false], [false, false], [false, false]]);
    const d = got(careFor(G, got(welcomeCompanion(G, home(), 'tiyaga')), 'tiyaga', 'fed'));
    expect(kingdomView(G, d).companions[0]).toMatchObject({ here: true, level: 1, have: 2, need: 3, bonus: 2, nextBonus: 4, grown: false, play: null, meal: { doneToday: true } });
  });
});
