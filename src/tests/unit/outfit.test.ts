import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { HeroId } from '../../content/heroes/roster';
import { commanderFor, outfitProgress, squadFor, wearOutfit } from '../../core/index';
import { migrateV32ToV33 } from '../../infrastructure/migrations/v32-to-v33';
import { NEED, OUTFIT } from '../../ui/outfit-text';
import { G, fresh, levels } from '../fixtures/game';

const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code ?? '');
const won = (n: number): SaveDocument => { const d = fresh(); return { ...d, stageStars: d.stageStars.map((_, i) => (i < n ? 3 : 0)) }; };
const friends = (n: number, heart = 3): SaveDocument => { const d = won(10); return { ...d, visits: { ...d.visits, met: Object.fromEntries(['agos', 'laot', 'sigla', 'habi'].slice(0, n).map((id) => [id, heart])) } } as SaveDocument; };
const forged = (n: number): SaveDocument => { const d = won(30); return { ...d, weapons: { ...d.weapons, lapuLapu: n } }; };
const called = (d: SaveDocument, id: HeroId): SaveDocument => ({ ...d, summon: { ...d.summon, called: [id] } } as SaveDocument);

describe('outfits', () => {
  it('are named, and every need is a target with words', () => {
    expect(Object.keys(OUTFIT).sort()).toEqual(Object.keys(G.outfits).sort());
    for (const [id, n] of Object.entries(G.outfits)) { expect(n.value).toBeGreaterThan(0); expect(NEED[n.kind](n.value, id)).toContain(String(n.value)); }
  });
  it('are earned by what each hero asks for', () => {
    expect(outfitProgress({ ...G, outfits: {} }, fresh(), 'bernardo')).toBeNull();
    expect(outfitProgress(G, fresh(), 'bagwis')).toMatchObject({ need: 20, earned: false });
    expect(outfitProgress(G, { ...levels(fresh(), { bahayHari: 9 }), heroXp: { ...fresh().heroXp, bagwis: 9e6 } }, 'bagwis')).toMatchObject({ have: 20, earned: true });
    expect(outfitProgress(G, won(9), 'habagat')).toMatchObject({ have: 9, need: 10, earned: false });
    expect(outfitProgress(G, won(10), 'habagat')).toMatchObject({ have: 10, earned: true });
    expect(outfitProgress(G, friends(2), 'marikit')).toMatchObject({ have: 2, earned: false });
    expect(outfitProgress(G, friends(4), 'marikit')).toMatchObject({ have: 3, earned: true });
    expect(outfitProgress(G, forged(2), 'lapuLapu')?.earned).toBe(false);
    expect(outfitProgress(G, forged(3), 'lapuLapu')?.earned).toBe(true);
    const base = won(30);
    const hard = { ...base, challenge: { ...base.challenge, hard: base.challenge.hard.map((_, i) => (i < 3 ? 1 : 0)), floor: 20 } } as SaveDocument;
    // The deed alone is not enough: the hero must be at the court.
    for (const id of ['gabriela', 'labaw'] as const) { expect(outfitProgress(G, hard, id)?.earned).toBe(false); expect(outfitProgress(G, called(hard, id), id)?.earned).toBe(true); }
  });
  it('of the second six need the hero at court, and the deed', () => {
    const base = won(30);
    const near = { ...base, challenge: { ...base.challenge, hard: base.challenge.hard.map((_, i) => (i < 6 ? 1 : 0)) }, heroStars: { ...base.heroStars, bantugan: 3 }, weapons: { ...base.weapons, tambuli: 4 } } as SaveDocument;
    for (const id of ['tambuli', 'urduja', 'kudarat', 'bantugan'] as const) { expect(outfitProgress(G, near, id)?.earned, id).toBe(false); expect(outfitProgress(G, called(near, id), id)?.earned, id).toBe(true); }
    expect(outfitProgress(G, called({ ...near, heroStars: { ...near.heroStars, bantugan: 2 } }, 'bantugan'), 'bantugan')).toEqual({ have: 2, need: 3, earned: false });
    expect(outfitProgress(G, called(friends(4), 'aliguyon'), 'aliguyon')).toEqual({ have: 4, need: 5, earned: false });
  });
  it('are there for every hero but the newest six, can be reached, and have their own names', () => {
    expect(Object.keys(G.outfits).sort()).toEqual(Object.keys(G.heroes.roster).filter((id) => !['sikatuna', 'kalangitan', 'palaris', 'tuwaang', 'agyu', 'kuyag'].includes(id)).sort());
    expect(new Set(Object.values(OUTFIT).map((o) => o.name)).size).toBe(Object.keys(OUTFIT).length);
    const top = { level: G.heroXp.maxLevel, weapon: G.weapons.metal.length, friends: Object.keys(G.visits.people).length, stage: fresh().stageStars.length, hard: fresh().stageStars.length, floor: 200, stars: 5 };
    for (const [id, n] of Object.entries(G.outfits)) expect(n.value, id).toBeLessThanOrEqual(top[n.kind]);
    const base = won(30);
    const all = { ...levels(base, { bahayHari: 10 }), summon: { ...base.summon, called: Object.keys(G.heroes.roster) }, challenge: { ...base.challenge, hard: base.challenge.hard.map(() => 1), floor: 30 },
      visits: { ...base.visits, met: Object.fromEntries(Object.keys(G.visits.people).map((k) => [k, 99])) }, heroXp: Object.fromEntries(Object.keys(base.heroXp).map((k) => [k, 9e6])), heroStars: Object.fromEntries(Object.keys(base.heroStars).map((k) => [k, 5])), weapons: Object.fromEntries(Object.keys(base.weapons).map((k) => [k, 10])) } as unknown as SaveDocument;
    for (const id of Object.keys(G.outfits) as HeroId[]) expect(outfitProgress(G, all, id)?.earned, id).toBe(true);
  });
  it('are put on and taken off, and only when earned', () => {
    expect(code(wearOutfit(G, won(9), 'habagat', true))).toBe('NOT_READY');
    expect(code(wearOutfit(G, won(10), 'bernardo', true))).toBe('NOT_READY');
    expect(code(wearOutfit(G, won(10), 'nobody' as HeroId, true))).toBe('NOT_READY');
    const on = wearOutfit(G, won(10), 'habagat', true);
    if (!on.ok) throw new Error('refused');
    expect(kingdomView(G, on.state).heroes.find((h) => h.id === 'habagat')?.outfit).toMatchObject({ worn: true, tried: true });
    const off = wearOutfit(G, on.state, 'habagat', false);
    expect(off.ok && off.state.outfits).toEqual({ habagat: false });
  });
  it('never change strength', () => {
    const d = won(10); const on = wearOutfit(G, d, 'habagat', true);
    if (!on.ok) throw new Error('refused');
    expect(commanderFor(G, on.state, 'habagat')).toEqual(commanderFor(G, d, 'habagat'));
    expect(squadFor(G, on.state, 'habagat')).toEqual(squadFor(G, d, 'habagat'));
  });
  it('are kept in the save, which refuses nonsense', () => {
    const load = (outfits: unknown) => () => parseSaveDocument(JSON.parse(JSON.stringify({ ...fresh(), outfits })), G);
    expect(load({ bagwis: true })().outfits).toEqual({ bagwis: true });
    for (const bad of [null, [], { bagwis: 1 }, { bernardo: true }, { bantugan: true }, { labaw: true }, { toString: true }]) expect(load(bad)).toThrow();
  });
  it('start empty for older kingdoms', () => {
    expect(migrateV32ToV33({ schemaVersion: 32, weapons: {} })).toEqual({ schemaVersion: 33, weapons: {}, outfits: {} });
  });
});
