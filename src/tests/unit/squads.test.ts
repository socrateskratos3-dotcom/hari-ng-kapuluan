import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, prepView } from '../../application/view';
import type { HeroId } from '../../content/heroes/roster';
import {
  NO_SQUADS, appoint, arenaBattle, arenaSide, armyCap, bestSquads, commanderFor, fightStage, playerSide, recall, setLeader, setSquad, simulate, squadPlaces, sweepStage, xpAt, type Outcome, type SideSetup, type Squads,
} from '../../core/index';
import { STRIKE_NAME } from '../../ui/hero-text';
import { G, T0, army, fresh, harness, levels, repo, rich, upgrade, withTroops, won } from '../fixtures/game';

const ok = (r: Outcome<SaveDocument>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const d: SaveDocument = { ...rich(withTroops(levels(fresh(), { bahayHari: 2 }, 1), army(60, 60, 60))), stageStars: won(3, 1, 1) };
const line = (q: Partial<Squads>, s = d): SaveDocument => ({ ...s, squads: { ...NO_SQUADS, ...q } });
const order = { stage: 1, troops: army(60, 60, 60), formation: 'hanay' as const };
const fight = (s: SaveDocument, stage = 1) => { const r = fightStage(G, s, { ...order, stage }, T0); if (!r.ok) throw new Error(r.code); return r; };
const strikes = (s: SaveDocument) => fight(s, 3).report.result.events.flatMap((e) => (e.type === 'strike' ? [e] : []));

describe('a hero in front of each kind of troops', () => {
  it('can be chosen, moved and taken out, as far as there are places', () => {
    expect([1, 3, 5].map((kl) => squadPlaces(G, levels(d, { bahayHari: kl })))).toEqual([2, 3, 4]);
    const two = ok(setSquad(G, ok(setSquad(G, d, 'talim', 'lapuLapu')), 'mamamana', 'marikit'));
    expect(two.squads).toEqual({ ...NO_SQUADS, talim: 'lapuLapu', mamamana: 'marikit' });
    expect(setSquad(G, two, 'bantay', 'habagat')).toMatchObject({ code: 'SQUADS_FULL', amount: 3 });
    expect(ok(setSquad(G, two, 'talim', 'habagat')).squads).toMatchObject({ talim: 'habagat', mamamana: 'marikit' });
    expect(ok(setSquad(G, two, 'talim', 'marikit')).squads).toMatchObject({ talim: 'marikit', mamamana: 'lapuLapu' });
    expect(ok(setSquad(G, two, 'bantay', 'marikit')).squads).toMatchObject({ bantay: 'marikit', mamamana: null });
    expect(ok(setSquad(G, two, 'talim', null)).squads.talim).toBeNull();
    expect(setSquad(G, d, 'talim', 'bagwis')).toMatchObject({ code: 'HERO_BUSY' });
    expect(setSquad(G, { ...d, stageStars: won(1) }, 'talim', 'habagat')).toMatchObject({ code: 'HERO_ABSENT' });
    expect(setSquad(G, d, 'talim', 'toString' as never)).toMatchObject({ code: 'HERO_ABSENT' });
    expect(setSquad(G, d, 'horse' as never, 'marikit')).toMatchObject({ code: 'INVALID_AMOUNT' });
  });
  it('changes places with the commander', () => {
    expect(ok(setLeader(G, line({ talim: 'marikit', bantay: 'lapuLapu' }), 'marikit'))).toMatchObject({ leader: 'marikit', squads: { talim: 'bagwis', bantay: 'lapuLapu' } });
    expect(ok(setLeader(G, line({ talim: 'marikit' }), 'lapuLapu')).squads.talim).toBe('marikit');
  });
  it('is filled in one step with the best free heroes for the troops at hand', () => {
    const five = levels(d, { bahayHari: 5 });
    expect(bestSquads(G, five).squads).toEqual({ bantay: 'habagat', talim: 'lapuLapu', mamamana: 'marikit', sagwan: null });
    expect(Object.values(bestSquads(G, d).squads).filter(Boolean)).toHaveLength(2);
    expect(Object.values(bestSquads(G, ok(appoint(G, d, 'sanayan', 'marikit', T0))).squads)).not.toContain('marikit');
  });
  it('helps only their own troops, with a passive from level 10, and does not make the army larger', () => {
    const at10 = { ...line({ mamamana: 'marikit', bantay: 'lapuLapu' }), heroXp: { ...d.heroXp, marikit: xpAt(G, 10) } };
    const side = playerSide(G, at10, order, T0);
    expect(side).toMatchObject({ lieutenants: [], passives: [] });
    expect(side.squads).toEqual({
      bantay: { attributes: commanderFor(G, at10, 'lapuLapu').attributes, strike: { kind: 'guard', level: 1, rarityScale: 1.1 } },
      mamamana: { attributes: commanderFor(G, at10, 'marikit').attributes, strike: { kind: 'daze', level: 1, rarityScale: 1.1 }, passive: { id: 'mapanuri', level: 1, rarityScale: 1.1 } },
    });
    expect(armyCap(G, at10)).toBe(armyCap(G, d));
    const left = (s: SaveDocument): number => fight(s, 3).report.result.player.hpPct;
    expect(left(line({ mamamana: 'marikit' }))).toBeGreaterThan(left(d));
    expect(left(at10)).toBeGreaterThan(left(line({ mamamana: 'marikit', bantay: 'lapuLapu' })));
    // The passive of a Pantas suits Mamamana best.
    const with10 = (q: Partial<Squads>): number => { const s = playerSide(G, { ...at10, squads: { ...NO_SQUADS, ...q } }, order, T0); return simulate(G.battle, { stage: 3, player: s }, 5).player.hpPct; };
    expect(with10({ mamamana: 'marikit' })).toBeGreaterThan(with10({ talim: 'marikit' }) - 0.05);
    const m = kingdomView(G, at10).heroes.find((h) => h.id === 'marikit');
    expect(m).toMatchObject({ squad: 'mamamana', suits: 'mamamana', strike: { kind: 'daze' } });
    expect(m?.strike.effect).toBeCloseTo(0.11, 10);
    expect(prepView(G, at10, order)).toMatchObject({ places: 2, nextPlaceKL: 3, refusal: null });
  });
  it('uses a special skill in the round of these troops and every fourth round after, while some still stand', () => {
    const got = strikes(line({ mamamana: 'marikit', bantay: 'lapuLapu' }));
    expect(got.slice(0, 2)).toMatchObject([{ round: 1, side: 'player', troop: 'mamamana', kind: 'daze' }, { round: 2, side: 'player', troop: 'bantay', kind: 'guard' }]);
    expect(got.every((e) => (e.round - (e.troop === 'mamamana' ? 1 : 2)) % 4 === 0)).toBe(true);
    const none = fightStage(G, line({ mamamana: 'marikit' }), { ...order, troops: army(60, 60) }, T0);
    if (!none.ok) throw new Error(none.code);
    expect(none.report.result.events.some((e) => e.type === 'strike')).toBe(false);
    expect(none.report.party.map((h) => h.id)).toEqual(['bagwis']);
  });
  it('each kind of special skill does what it says', () => {
    const base: SideSetup = { ...playerSide(G, line({ mamamana: 'marikit' }), order, T0) };
    const first = (kind: 'charge' | 'guard' | 'break' | 'daze' | null) => {
      const q = base.squads!.mamamana!;
      const { strike: _s, ...plain } = q;
      const r = simulate(G.battle, { stage: 3, player: { ...base, squads: { mamamana: kind ? { ...q, strike: { kind, level: 1, rarityScale: 1 } } : plain } } }, 7);
      const [mine, theirs] = r.events.flatMap((e) => (e.type === 'attack' && e.round === 1 ? [e] : []));
      return { deals: mine!.damage, takes: theirs!.damage, lost: theirs!.losses };
    };
    const none = first(null);
    expect(first('charge').deals).toBeGreaterThan(none.deals);
    expect(first('break').deals).toBeGreaterThan(none.deals);
    expect(first('daze').takes / none.takes).toBeCloseTo(0.9, 10);
    expect(first('guard').takes).toBe(none.takes);
    expect(first('guard').lost.mamamana).toBeLessThan(none.lost.mamamana);
    expect(first('guard').lost.talim).toBe(none.lost.talim);
  });
  it('gives each of them the same XP as the commander', () => {
    const first = fight({ ...line({ mamamana: 'marikit', talim: 'lapuLapu' }), stageStars: won(1) }, 2);
    expect(first.state.heroXp).toMatchObject({ bagwis: 90, marikit: 90, lapuLapu: 90, habagat: 0 });
    expect(first.report.party.map((h) => h.id)).toEqual(['bagwis', 'lapuLapu', 'marikit']);
    expect(first.report.squads).toEqual({ ...NO_SQUADS, talim: 'lapuLapu', mamamana: 'marikit' });
    const again = sweepStage(G, line({ mamamana: 'marikit' }), order, T0);
    if (!again.ok) throw new Error(again.code);
    expect(again.state.heroXp).toMatchObject({ bagwis: 17.5, marikit: 17.5, lapuLapu: 0 });
  });
  it('stays home with a court duty, and returns when it ends', () => {
    const posted = ok(appoint(G, line({ mamamana: 'marikit', talim: 'lapuLapu' }), 'sanayan', 'marikit', T0));
    expect(posted.squads.mamamana).toBe('marikit');
    expect(Object.keys(playerSide(G, posted, order, T0).squads!)).toEqual(['talim']);
    expect(fight(posted).report.party.map((h) => h.id)).toEqual(['bagwis', 'lapuLapu']);
    expect(Object.keys(playerSide(G, ok(recall(posted, 'sanayan')), order, T0).squads!)).toHaveLength(2);
  });
  it('fights in the Arena too, also against armies stored before', () => {
    const r = arenaSide(G, line({ mamamana: 'marikit' }), order, T0);
    if (!r.ok) throw new Error(r.code);
    expect(r.army.squads).toEqual({ ...NO_SQUADS, mamamana: 'marikit' });
    const { squads: _q, ...old } = playerSide(G, d, order, T0);
    const stored: SideSetup = { ...old, lieutenants: [old.commander], passives: [{ id: 'matibay', level: 1, rarityScale: 1, holder: 'lieutenant' }] };
    expect(arenaBattle(G, r.side, stored, 3).events.some((e) => e.type === 'strike')).toBe(true);
  });
  it('is saved, checked on load, and takes over the lieutenants of older saves', async () => {
    const { squads: _s, ...old } = levels(d, { bahayHari: 5 });
    const from = (...lieutenants: HeroId[]): Squads => parseSaveDocument(upgrade({ ...old, lieutenants }, 28), G).squads;
    expect(from()).toEqual(NO_SQUADS);
    expect(from('marikit', 'lapuLapu')).toEqual({ ...NO_SQUADS, mamamana: 'marikit', talim: 'lapuLapu' });
    expect(from('habagat', 'lapuLapu')).toEqual({ ...NO_SQUADS, bantay: 'habagat', talim: 'lapuLapu' }); // no Sagwan troops yet
    for (const squads of [undefined, [], {}, { ...NO_SQUADS, talim: 'bagwis' }, { ...NO_SQUADS, talim: 'marikit', bantay: 'marikit' }, { ...NO_SQUADS, talim: 'x' }, { ...NO_SQUADS, horse: null }, { bantay: 'lapuLapu', talim: 'marikit', mamamana: 'habagat', sagwan: null }]) {
      expect(() => parseSaveDocument({ ...d, squads }, G)).toThrow();
    }
    const h = harness();
    const s = h.make();
    await s.start();
    await s.importSave(await repo().exportText(d));
    expect(s.setSquad('mamamana', 'marikit').ok).toBe(true);
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document.squads.mamamana).toBe('marikit');
    expect(again.bestSquads().ok).toBe(true);
  });
  it('has a name for the special skill of every hero', () => {
    expect(Object.keys(STRIKE_NAME).sort()).toEqual(Object.keys(G.heroes.roster).sort());
    expect(new Set(Object.values(STRIKE_NAME)).size).toBe(Object.keys(STRIKE_NAME).length);
  });
});
