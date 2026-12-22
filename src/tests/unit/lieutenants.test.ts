import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, prepView } from '../../application/view';
import { appoint, armyCap, commanderFor, fightStage, playerSide, recall, setLeader, sweepStage, toggleLieutenant, xpAt, type Outcome } from '../../core/index';
import { G, T0, army, fresh, harness, levels, repo, rich, upgrade, withTroops } from '../fixtures/game';

const ok = (r: Outcome<SaveDocument>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const d: SaveDocument = { ...rich(withTroops(levels(fresh(), { bahayHari: 2 }, 1), army(60, 60, 60))), stageStars: [3, 1, 1, 0, 0] };
const team = (...l: SaveDocument['lieutenants']): SaveDocument => ({ ...d, lieutenants: l });
const order = { stage: 1, troops: army(60, 60, 60), formation: 'hanay' as const };

describe('lieutenants (SYS §15)', () => {
  it('can be added and taken out, up to two', () => {
    const two = ok(toggleLieutenant(G, ok(toggleLieutenant(G, d, 'marikit')), 'habagat'));
    expect(two.lieutenants).toEqual(['marikit', 'habagat']);
    expect(toggleLieutenant(G, two, 'lapuLapu')).toMatchObject({ code: 'LIEUTENANTS_FULL', amount: 2 });
    expect(ok(toggleLieutenant(G, two, 'marikit')).lieutenants).toEqual(['habagat']);
    expect(toggleLieutenant(G, d, 'bagwis')).toMatchObject({ code: 'HERO_BUSY' });
    expect(toggleLieutenant(G, { ...d, stageStars: [1, 0, 0, 0, 0] }, 'habagat')).toMatchObject({ code: 'HERO_ABSENT' });
    expect(toggleLieutenant(G, d, 'toString' as never)).toMatchObject({ code: 'HERO_ABSENT' });
  });
  it('change places with the leader when they take command', () => {
    expect(ok(setLeader(G, team('marikit', 'lapuLapu'), 'marikit'))).toMatchObject({ leader: 'marikit', lieutenants: ['bagwis', 'lapuLapu'] });
    expect(ok(setLeader(G, team('marikit'), 'lapuLapu'))).toMatchObject({ leader: 'lapuLapu', lieutenants: ['marikit'] });
  });
  it('add their attributes, and their passive from level 10, but no active skill or army size', () => {
    const at10 = { ...team('marikit', 'lapuLapu'), heroXp: { ...d.heroXp, marikit: xpAt(G, 10) } };
    const side = playerSide(G, at10, order, T0);
    expect(side.lieutenants).toEqual([commanderFor(G, at10, 'marikit').attributes, commanderFor(G, at10, 'lapuLapu').attributes]);
    expect(side.passives).toEqual([{ id: 'mapanuri', level: 1, rarityScale: 1.1, holder: 'lieutenant' }]);
    expect(side.active?.id).toBe('sugod');
    expect(armyCap(G, at10)).toBe(armyCap(G, d));
    const left = (s: SaveDocument): number => { const r = fightStage(G, s, { ...order, stage: 3 }, T0); if (!r.ok) throw new Error(r.code); return r.report.result.player.hpPct; };
    expect(left(team('marikit', 'lapuLapu'))).toBeGreaterThan(left(d));
    expect(left(at10)).toBeGreaterThan(left(team('marikit', 'lapuLapu')));
    const m = kingdomView(G, at10).heroes.find((h) => h.id === 'marikit');
    expect(m?.lieutenant).toBe(true);
    expect(m?.passive.aideEffect).toBeCloseTo(0.055, 10);
    expect(prepView(G, at10, order)).toMatchObject({ maxLieutenants: 2, refusal: null });
  });
  it('each earn the same XP as the leader', () => {
    const first = fightStage(G, { ...team('marikit', 'lapuLapu'), stageStars: [1, 0, 0, 0, 0], }, { ...order, stage: 2 }, T0);
    if (!first.ok) throw new Error(first.code);
    expect(first.state.heroXp).toEqual({ bagwis: 90, marikit: 90, lapuLapu: 90, habagat: 0 });
    expect(first.report.party).toEqual(['bagwis', 'marikit', 'lapuLapu'].map((id) => ({ id, before: 1, after: 2 })));
    const again = sweepStage(G, team('marikit'), order, T0);
    if (!again.ok) throw new Error(again.code);
    expect(again.state.heroXp).toEqual({ bagwis: 17.5, marikit: 17.5, lapuLapu: 0, habagat: 0 });
    expect(again.state.sweep.bank).toBe(9);
  });
  it('stay home while they have a court duty, and return when it ends', () => {
    const posted = ok(appoint(G, team('marikit', 'lapuLapu'), 'sanayan', 'marikit', T0));
    expect(posted.lieutenants).toEqual(['marikit', 'lapuLapu']);
    expect(playerSide(G, posted, order, T0).lieutenants).toHaveLength(1);
    const r = fightStage(G, posted, order, T0);
    if (!r.ok) throw new Error(r.code);
    expect(r.report.party.map((h) => h.id)).toEqual(['bagwis', 'lapuLapu']);
    expect(r.state.heroXp.marikit).toBe(0);
    expect(playerSide(G, ok(recall(posted, 'sanayan')), order, T0).lieutenants).toHaveLength(2);
    expect(toggleLieutenant(G, { ...posted, lieutenants: [] }, 'marikit')).toMatchObject({ code: 'HERO_BUSY' });
  });
  it('are saved, start empty in older saves, and are checked on load', async () => {
    const { lieutenants: _l, ...old } = d;
    expect(parseSaveDocument(upgrade(old, 9), G)).toEqual(d);
    for (const lieutenants of [undefined, 'marikit', ['bagwis'], ['marikit', 'marikit'], ['x'], ['toString'], [1], ['marikit', 'lapuLapu', 'habagat']]) {
      expect(() => parseSaveDocument({ ...d, lieutenants }, G)).toThrow();
    }
    expect(() => parseSaveDocument({ ...d, stageStars: [1, 0, 0, 0, 0], lieutenants: ['habagat'] }, G)).toThrow();
    const h = harness();
    const s = h.make();
    await s.start();
    await s.importSave(await repo().exportText(d));
    expect(s.toggleLieutenant('marikit').ok).toBe(true);
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document.lieutenants).toEqual(['marikit']);
  });
});
