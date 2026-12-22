import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, prepView } from '../../application/view';
import { appoint, armyCap, checkBattle, commanderFor, fightStage, setLeader, xpAt, type Outcome } from '../../core/index';
import { BAGWIS_ACTIVE, BAGWIS_ATTRIBUTES } from '../fixtures/battle';
import { G, T0, army, fresh, harness, levels, upgrade, withTroops, won } from '../fixtures/game';

const ok = (r: Outcome<SaveDocument>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const d: SaveDocument = { ...withTroops(levels(fresh(), { bahayHari: 2 }, 1), army(60, 60)), stageStars: won(1, 1, 1) };
const order = { stage: 1, troops: army(60, 60), formation: 'hanay' as const };

describe('army leader', () => {
  it('has SYS §9 attributes and the SYS §11 skill of the class', () => {
    expect(commanderFor(G, d, 'bagwis')).toEqual({ attributes: BAGWIS_ATTRIBUTES, active: BAGWIS_ACTIVE, passives: [] });
    expect(commanderFor(G, d, 'lapuLapu')).toEqual({ attributes: { lakas: 16, liksi: 16, tatag: 10, talino: 10, pamumuno: 10 }, active: { id: 'sugod', level: 1, rarityScale: 1.1 }, passives: [] });
    expect(commanderFor(G, d, 'marikit')).toEqual({ attributes: { lakas: 10, liksi: 10, tatag: 10, talino: 16, pamumuno: 16 }, active: { id: 'tuso', level: 1, rarityScale: 1.1 }, passives: [] });
    expect(commanderFor(G, d, 'habagat')).toEqual({ attributes: { lakas: 10, liksi: 16, tatag: 10, talino: 10, pamumuno: 16 }, active: { id: 'daluyong', level: 1, rarityScale: 1.1 }, passives: [] });
    // SYS §23 example: Bihira L20 Mandaragat has Liksi 40.7 and Talino 25.2.
    const l20 = { ...levels(d, { bahayHari: 4 }), heroXp: { ...d.heroXp, habagat: xpAt(G, 20) } };
    expect(commanderFor(G, l20, 'habagat').attributes.liksi).toBeCloseTo(40.7, 10);
    expect(commanderFor(G, l20, 'habagat').attributes.talino).toBeCloseTo(25.2, 10);
  });
  it('changes the army size limit, the battle and the skill that is used', () => {
    expect([armyCap(G, d), armyCap(G, ok(setLeader(G, d, 'marikit')))]).toEqual([240, 280]);
    for (const [id, skill, effect] of [['bagwis', 'sugod', 0.3], ['lapuLapu', 'sugod', 0.33], ['marikit', 'tuso', 0.22], ['habagat', 'daluyong', 0.22]] as const) {
      const r = fightStage(G, ok(setLeader(G, d, id)), order, T0);
      if (!r.ok) throw new Error(r.code);
      const used = r.report.result.events.find((e) => e.type === 'skill');
      expect(r.report.leader).toBe(id);
      expect(used).toMatchObject({ skill, side: 'player' });
      expect(used?.type === 'skill' ? used.effect : 0).toBeCloseTo(effect, 10);
      expect(prepView(G, ok(setLeader(G, d, id)), order).outlook).not.toBeNull();
    }
  });
  it('has the SYS §11 passive skill of the class from level 10, for the whole battle', () => {
    const at = (l: number): SaveDocument => ({ ...levels(d, { bahayHari: 4 }), heroXp: { ...fresh().heroXp, bagwis: xpAt(G, l), lapuLapu: xpAt(G, l), marikit: xpAt(G, l), habagat: xpAt(G, l) } });
    for (const [id, passive, rarityScale] of [['bagwis', 'tapang', 1], ['lapuLapu', 'tapang', 1.1], ['marikit', 'mapanuri', 1.1], ['habagat', 'bihasa', 1.1]] as const) {
      expect(commanderFor(G, at(9), id).passives).toEqual([]);
      expect(commanderFor(G, at(10), id).passives).toEqual([{ id: passive, level: 1, rarityScale, holder: 'commander' }]);
      const seen = kingdomView(G, at(9)).heroes.find((h) => h.id === id)?.passive;
      expect(seen).toMatchObject({ id: passive, unlockLevel: 10, unlocked: false });
      expect(seen?.effect).toBeCloseTo(0.1 * rarityScale, 10);
      expect(kingdomView(G, at(10)).heroes.find((h) => h.id === id)?.passive.unlocked).toBe(true);
    }
    // The skill itself, apart from the attributes: the same level 10 leader with and without it.
    const without = { ...G, heroes: { ...G.heroes, passiveLevel: 99 } };
    const left = (rules: typeof G, troops: ReturnType<typeof army>): number => {
      const r = fightStage(rules, withTroops(at(10), troops), { stage: 4, troops, formation: 'hanay' }, T0);
      if (!r.ok) throw new Error(r.code);
      return r.report.result.player.hpPct;
    };
    expect(left(G, army(0, 200))).toBeGreaterThan(left(without, army(0, 200)));
    expect(left(G, army(200))).toBe(left(without, army(200)));
  });
  it('must have joined and be free, and a busy leader can be replaced', () => {
    expect(setLeader(G, { ...d, stageStars: won(1) }, 'habagat')).toMatchObject({ code: 'HERO_ABSENT' });
    expect(setLeader(G, d, 'toString' as never)).toMatchObject({ code: 'HERO_ABSENT' });
    const posted = ok(appoint(G, d, 'sanayan', 'bagwis', T0));
    expect(checkBattle(G, posted, order)).toMatchObject({ code: 'COMMANDER_AWAY' });
    expect(setLeader(G, posted, 'bagwis')).toMatchObject({ code: 'HERO_BUSY' });
    expect(checkBattle(G, ok(setLeader(G, posted, 'lapuLapu')), order)).toBeUndefined();
  });
  it('is saved, defaults to Bagwis in older saves, and is checked on load', async () => {
    const { leader: _leader, heroXp: _heroXp, lieutenants: _lieutenants, ...rest } = fresh();
    expect(parseSaveDocument(upgrade(rest, 6), G)).toEqual(fresh());
    for (const leader of ['x', 'toString', null, 'habagat']) expect(() => parseSaveDocument({ ...fresh(), leader }, G)).toThrow();
    const h = harness();
    const s = h.make();
    await s.start();
    await s.importSave(await (await import('../fixtures/game')).repo().exportText(d));
    expect(s.setLeader('lapuLapu').ok).toBe(true);
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document.leader).toBe('lapuLapu');
  });
});
