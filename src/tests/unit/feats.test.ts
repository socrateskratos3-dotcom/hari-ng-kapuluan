import { describe, expect, it } from 'vitest';
import { claimFeats, countVoyage, countWin, featIds, featProgress, featReady, refreshWeek } from '../../core/index';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { FeatId } from '../../content/game/feats';
import { G, fresh, harness, levels, upgrade, won } from '../fixtures/game';

const all = G.feats.all;
const total = (k: 'perlas' | 'panawagan'): number => Object.values(all).reduce((n, f) => n + (f.reward.items[k] ?? 0), 0);
const claim = (s: SaveDocument, ...ids: FeatId[]) => { const r = claimFeats(G, s, ids); if (!r.ok) throw new Error(r.code); return r; };

describe('achievements (SYS §26)', () => {
  it('there are 30, in the numbers of the specification', () => {
    const n = (g: string): number => Object.values(all).filter((f) => f.group === g).length;
    expect(featIds(G)).toHaveLength(30);
    expect(['kaharian', 'hukbo', 'bayani', 'dagat', 'ugnayan', 'lahi'].map(n)).toEqual([6, 6, 6, 4, 4, 4]);
    expect([total('perlas'), total('panawagan'), G.feats.xp]).toEqual([300, 30, 100]);
  });
  it('every goal can be reached in this version', () => {
    expect(all.kl10.target).toBeLessThanOrEqual(G.maxBuildingLevel);
    expect(all.allBuilt.target).toBe(Object.keys(G.buildings).length);
    expect(all.levels60.target).toBeLessThanOrEqual(all.allBuilt.target * G.maxBuildingLevel);
    expect(all.stages30.target).toBeLessThanOrEqual(G.battle.stages.length);
    expect(all.stars75.target).toBeLessThanOrEqual(3 * G.battle.stages.length);
    expect(all.floor25.target).toBeLessThanOrEqual(G.challenges.tower.top);
    expect(all.heroes20.target).toBeLessThanOrEqual(Object.keys(G.heroes.roster).length);
    expect(all.hero30.target).toBeLessThanOrEqual(G.heroXp.maxLevel);
    expect(all.star4.target).toBeLessThanOrEqual(G.heroStars.cost.length + 1);
    expect(all.weapon5.target).toBeLessThanOrEqual(G.weapons.metal.length);
    expect(all.gear10.target).toBeLessThanOrEqual(G.gear.maxLevel);
    expect(all.ships3.target).toBeLessThanOrEqual(G.sea.maxShips);
    expect(all.isles3.target).toBeLessThanOrEqual(Object.keys(G.isles.all).length);
    expect(all.ally3.target).toBeLessThanOrEqual(Object.keys(G.diplomacy.specialty).length);
    expect(all.friends5.target).toBeLessThanOrEqual(Object.keys(G.visits.people).length);
    expect(all.heirTitle3.target).toBeLessThanOrEqual(G.deeds.titles.length);
  });
  it('a new kingdom has reached none', () => {
    expect(featIds(G).filter((id) => featReady(G, fresh(), id))).toEqual([]);
    expect(claimFeats(G, fresh(), featIds(G))).toEqual({ ok: false, code: 'NOT_READY' });
  });
  it('a reward is given once, with 100 Ruler XP', () => {
    const s = levels(fresh(), { bahayHari: 5 });
    const r = claim(s, 'kl5');
    expect(r).toMatchObject({ granted: { items: { perlas: 10 } }, count: 1 });
    expect([r.state.inventory.perlas, r.state.ruler.xp - s.ruler.xp, r.state.feats.claimed]).toEqual([10, 100, ['kl5']]);
    expect(claimFeats(G, r.state, ['kl5'])).toEqual({ ok: false, code: 'NOT_READY' });
    expect(claimFeats(G, s, ['kl10'])).toEqual({ ok: false, code: 'NOT_READY' });
    expect(claimFeats(G, s, ['toString' as FeatId])).toEqual({ ok: false, code: 'NOT_READY' });
    expect(claimFeats(G, s, ['kl5', 'kl5'])).toMatchObject({ ok: true, count: 1 });
  });
  it('all that are ready can be taken together', () => {
    const s = { ...levels(fresh(), { bahayHari: 10 }), stageStars: won(...Array<number>(10).fill(1)) };
    const r = claim(s, ...featIds(G));
    expect(r.state.feats.claimed).toEqual(['kl5', 'kl10', 'stages10']);
    expect(r.granted.items).toEqual({ perlas: 40, panawagan: 3 });
  });
  it('wins and voyages are counted for ever, not only for the week', () => {
    const s = countVoyage(countWin(countWin(fresh())));
    const next = refreshWeek(G, { ...s, sweep: { ...s.sweep, dayIndex: s.sweep.dayIndex + 7 } }, s.sweep.dayIndex).state;
    expect([next.week.wins, next.feats.wins, next.feats.voyages]).toEqual([0, 2, 1]);
    expect(featProgress(G, { ...s, feats: { ...s.feats, wins: 70 } }, 'wins50')).toBe(50);
  });
  it('a pact stays even when Ugnayan falls', () => {
    const [f, t] = Object.entries(fresh().ties)[0]!;
    const s = { ...fresh(), ties: { ...fresh().ties, [f]: { ...t, pact: true, ugnayan: 10 } } };
    expect(featReady(G, s, 'ally1')).toBe(true);
  });
  it('counts heirs, their titles, consorts, ships, friends and gear', () => {
    const s = fresh();
    const heir = { name: 'Tala', parent: null, bornUtcMs: 0, born: {}, taughtMs: {}, tutor: null, role: null, renown: 45, journeys: 0, journey: null, lastBattleUtcMs: null } as unknown as SaveDocument['heirs'][number];
    const towns = Object.keys(s.visits.met).slice(0, 5);
    const rich = { ...s, heirs: [heir], consorts: { ...s.consorts, hiyas: { ...s.consorts.hiyas, status: 'consort' as const } },
      visits: { ...s.visits, met: { ...s.visits.met, ...Object.fromEntries(towns.map((t) => [t, 9])) } },
      sea: { ...s.sea, ships: [1, 2, 3].map((id) => ({ id, kind: 'balangay' as never, durability: 100, readyUtcMs: 0, voyage: null })) },
      gear: { ...s.gear, items: [{ id: 1, slot: 'weapon' as never, rarity: 'bihira' as never, minor: 'lakas' as const, level: 10, hero: null }] } };
    expect(featIds(G).filter((id) => featReady(G, rich, id)).sort()).toEqual(['friends5', 'gear10', 'heir1', 'heirTitle1', 'heirTitle3', 'ships3', 'wed1']);
  });
});

describe('saves and news', () => {
  it('v41 begins older kingdoms with the wins that are certain', () => {
    const d = { ...fresh(), stageStars: won(3, 1) };
    const { feats: _f, ...old } = d;
    expect(parseSaveDocument(upgrade({ ...old, schemaVersion: 40 }, 40), G)).toEqual({ ...d, feats: { wins: 2, voyages: 0, claimed: [] } });
    expect((upgrade({ ...old, week: { ...d.week, wins: 9, voyages: 4 } }, 40) as SaveDocument).feats).toEqual({ wins: 9, voyages: 4, claimed: [] });
  });
  it('impossible values are refused', () => {
    const s = claim(levels(fresh(), { bahayHari: 5, palayan: 4, kahuyan: 4 }), 'kl5').state;
    expect(parseSaveDocument(s, G)).toEqual(s);
    for (const feats of [undefined, { ...s.feats, wins: -1 }, { ...s.feats, voyages: 1.5 }, { ...s.feats, claimed: ['x'] }, { ...s.feats, claimed: ['kl5', 'kl5'] }, { ...s.feats, claimed: ['kl5', 'kl10'] }])
      expect(() => parseSaveDocument({ ...s, feats }, G), JSON.stringify(feats)).toThrow();
    expect(() => parseSaveDocument({ ...s, week: { ...s.week, wins: 1 } }, G)).toThrow();
  });
  it('the player hears about a finished one, once, and can claim it', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    const near = { ...levels(s.document, { bahayHari: 5, palayan: 4, kahuyan: 4 }), feats: { wins: 0, voyages: 0, claimed: [] } };
    (s as unknown as { doc: SaveDocument }).doc = { ...near, facilities: { ...near.facilities }, court: { ...near.court, judged: 24 } };
    (s as unknown as { commit: (f: (d: SaveDocument) => unknown) => unknown }).commit((d) => ({ ok: true, state: { ...d, court: { ...d.court, judged: 25 } } }));
    expect(s.takeNotices().filter((n) => n.type === 'feat')).toContainEqual({ type: 'feat', id: 'judge25' });
    expect(kingdomView(G, s.document).missions.feats).toMatchObject({ ready: 3, xp: 100 });
    expect(s.claimFeats('judge25')).toMatchObject({ ok: true, granted: { items: { panawagan: 2 } } });
    expect(s.claimFeats()).toMatchObject({ ok: true, count: 2 });
    expect(s.takeNotices().filter((n) => n.type === 'feat')).toEqual([]);
    expect(kingdomView(G, s.document).missions.feats.ready).toBe(0);
  });
});
