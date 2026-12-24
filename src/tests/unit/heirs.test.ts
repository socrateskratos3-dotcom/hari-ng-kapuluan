import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import {
  NO_BONUSES, appoint, aptitude, checkBattle, fightStage, heirStage, nameHeir, productionBonuses, roleBonus, setRole, setTutor, simulate, welcomeHeirs,
  type Heir, type Outcome,
} from '../../core/index';
import { BAGWIS_ATTRIBUTES } from '../fixtures/battle';
import { G, T0, army, fresh, harness, levels, rich, upgrade, withTroops, won, NEW_RULER_BONUS } from '../fixtures/game';

const D = 24 * 3_600_000;
const ok = (r: Outcome<SaveDocument>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const code = (r: Outcome<SaveDocument>): string => (r.ok ? 'ok' : r.code);
const kl = (n: number): SaveDocument => ({ ...rich(levels(fresh(), { bahayHari: n }, 1)), stageStars: won(1) });
const heir = (over: Partial<Heir> = {}): Heir => ({
  name: null, parent: null, bornUtcMs: T0, born: { pamamahala: 60, digma: 55, kalakalan: 50 }, taughtMs: { pamamahala: 0, digma: 0, kalakalan: 0 }, tutor: null, role: null, renown: 0, journeys: 0, journey: null, lastBattleUtcMs: null, ...over,
});
const family = (...heirs: Heir[]): SaveDocument => ({ ...kl(9), heirs });

describe('heirs arrive and grow (SYS §23)', () => {
  it('at Kingdom 4, 7 and 9, once each, with aptitudes near the parents', () => {
    expect(welcomeHeirs(G, kl(3), T0).heirs).toHaveLength(0);
    const one = welcomeHeirs(G, kl(4), T0);
    expect(one.heirs).toHaveLength(1);
    expect(welcomeHeirs(G, one, T0 + D)).toBe(one);
    expect(welcomeHeirs(G, kl(9), T0).heirs).toHaveLength(3);
    const seen = { alone: new Set<number>(), wed: new Set<number>() };
    for (let battleSeed = 0; battleSeed < 400; battleSeed++) {
      const d = { ...kl(4), battleSeed };
      const wed = { ...d, consorts: { ...d.consorts, hiyas: { ...d.consorts.hiyas, scenes: 6, trust: 50, status: 'consort' as const } } };
      seen.alone.add(welcomeHeirs(G, d, T0).heirs[0]!.born.kalakalan);
      seen.wed.add(welcomeHeirs(G, wed, T0).heirs[0]!.born.kalakalan);
      expect(welcomeHeirs(G, wed, T0).heirs[0]!.parent).toBe('hiyas');
    }
    expect([Math.min(...seen.alone), Math.max(...seen.alone)]).toEqual([40, 60]);
    expect([Math.min(...seen.wed), Math.max(...seen.wed)]).toEqual([50, 70]);
    // With two consorts, the heirs are shared between them.
    const both = { ...kl(9), consorts: { ...fresh().consorts, hiyas: { ...fresh().consorts.hiyas, status: 'consort' as const }, ligaya: { ...fresh().consorts.ligaya, status: 'consort' as const } } };
    expect(welcomeHeirs(G, both, T0).heirs.map((h) => h.parent)).toEqual(['hiyas', 'ligaya', 'hiyas']);
  });
  it('the birth is dated to the moment Bahay-Hari finished, even while away', () => {
    const d = { ...kl(3), builder: { building: 'bahayHari' as const, toLevel: 4, startUtcMs: T0, endUtcMs: T0 + D, paid: {} } };
    expect(settleKingdom(d, T0 + 10 * D, G, NO_BONUSES).document.heirs[0]?.bornUtcMs).toBe(T0 + D);
  });
  it('stages change at 3, 7 and 14 days', () => {
    expect([0, 3 * D - 1, 3 * D, 7 * D, 14 * D - 1, 14 * D].map((t) => heirStage(G, heir(), T0 + t))).toEqual(['infant', 'infant', 'child', 'youth', 'youth', 'adult']);
  });
  it('is named once, from the list, without repeats', () => {
    const d = ok(nameHeir(G, family(heir(), heir()), 0, 'Likha'));
    expect(code(nameHeir(G, d, 0, 'Bituin'))).toBe('NO_HEIR');
    expect(code(nameHeir(G, d, 1, 'Likha'))).toBe('NO_HEIR');
    expect(code(nameHeir(G, d, 1, '<b>'))).toBe('NO_HEIR');
    expect(code(nameHeir(G, d, 5, 'Bituin'))).toBe('NO_HEIR');
  });
});

describe('lessons', () => {
  const at = T0 + 3 * D;
  it('add one point a full day, keep partial days between tutors, and stop at +20', () => {
    expect(code(setTutor(G, family(heir()), 0, 'lapuLapu', at - 1))).toBe('TOO_YOUNG');
    const d = ok(setTutor(G, family(heir()), 0, 'lapuLapu', at));
    const digma = (s: SaveDocument, t: number): number => aptitude(G, s.heirs[0]!, 'digma', t);
    expect([digma(d, at + D - 1), digma(d, at + D), digma(d, at + 90 * D)]).toEqual([55, 56, 75]);
    expect(aptitude(G, d.heirs[0]!, 'pamamahala', at + 9 * D)).toBe(60);
    const paused = ok(setTutor(G, d, 0, null, at + 1.5 * D));
    expect(digma(paused, at + 50 * D)).toBe(56);
    expect(digma(ok(setTutor(G, paused, 0, 'lapuLapu', at + 50 * D)), at + 50.5 * D)).toBe(57);
  });
  it('a hero has one duty at a time, and a teaching commander cannot march', () => {
    const d = ok(setTutor(G, family(heir(), heir()), 0, 'bagwis', at));
    expect(code(setTutor(G, d, 1, 'bagwis', at))).toBe('HERO_BUSY');
    expect(code(appoint(G, d, 'sanayan', 'bagwis', at))).toBe('HERO_BUSY');
    expect(code(setTutor(G, ok(appoint(G, family(heir()), 'sanayan', 'lapuLapu', at)), 0, 'lapuLapu', at))).toBe('HERO_BUSY');
    const order = { stage: 1, troops: army(10), formation: 'hanay' as const };
    expect(checkBattle(G, withTroops(d, army(10)), order)).toMatchObject({ code: 'COMMANDER_AWAY' });
  });
});

describe('adult roles', () => {
  const now = T0 + 14 * D;
  it('need an adult, and only one heir may hold each', () => {
    expect(code(setRole(G, family(heir()), 0, 'regent', now - 1))).toBe('TOO_YOUNG');
    const d = ok(setRole(G, family(heir(), heir()), 0, 'regent', now));
    expect(code(setRole(G, d, 1, 'regent', now))).toBe('ROLE_TAKEN');
    expect(code(setRole(G, d, 1, 'marshal', now))).toBe('ok');
    expect(code(setRole(G, d, 1, 'captain' as never, now))).toBe('NO_HEIR');
  });
  it('a regent raises all production by 0.1% a point, between 0 and 5%', () => {
    const regent = (pamamahala: number): number => productionBonuses(G, family(heir({ role: 'regent', born: { pamamahala, digma: 50, kalakalan: 50 } })), now).palay - NEW_RULER_BONUS;
    expect([regent(40), regent(60), regent(100)].map((x) => Number(x.toFixed(6)))).toEqual([0, 0.01, 0.05]);
  });
  it('a marshal strengthens attacks in the battle that is really fought', () => {
    const d = withTroops(family(heir({ role: 'marshal', born: { pamamahala: 50, digma: 100, kalakalan: 50 } })), army(40, 40));
    expect(roleBonus(G, d, 'marshal', now)).toBeCloseTo(0.05, 12);
    const order = { stage: 1, troops: army(40, 40), formation: 'hanay' as const };
    const hit = (s: SaveDocument): number => {
      const r = fightStage(G, s, order, now);
      if (!r.ok) throw new Error(r.code);
      const e = r.report.result.events.find((x) => x.type === 'attack' && x.side === 'player');
      return e?.type === 'attack' ? e.damage : 0;
    };
    expect(hit(d) / hit({ ...d, heirs: [] })).toBeCloseTo(1.05, 10);
    const side = { troops: army(1), commander: BAGWIS_ATTRIBUTES, lieutenants: [], formation: 'hanay' as const, strength: 1, starving: false, passives: [] };
    for (const attackBonus of [-0.1, NaN, Infinity]) expect(() => simulate(G.battle, { stage: 1, player: { ...side, attackBonus } }, 1)).toThrow();
  });
});

describe('heirs in saves', () => {
  it('migrates v5 and rejects impossible families', () => {
    const { heirs: _heirs, ...rest } = fresh();
    expect(parseSaveDocument(upgrade(rest, 5), G)).toEqual(fresh());
    const load = (...h: object[]) => () => parseSaveDocument({ ...family(...(h as Heir[])), lastSavedUtcMs: T0 + 20 * D }, G);
    expect(load(heir({ name: 'Likha', role: 'regent', tutor: { hero: 'bagwis', sinceUtcMs: T0 } }), heir())).not.toThrow();
    const bad = [{ name: 'X' }, { parent: 'toString' }, { role: 'captain' }, { bornUtcMs: T0 + 10 * D, role: 'regent' }, { tutor: {} }, { tutor: { hero: 'x', sinceUtcMs: 1 } },
      { born: { pamamahala: 101, digma: 1, kalakalan: 1 } }, { taughtMs: { pamamahala: 21 * D, digma: 0, kalakalan: 0 } }];
    for (const b of bad) expect(load({ ...heir(), ...b }), JSON.stringify(b)).toThrow();
    expect(load(heir({ name: 'Likha' }), heir({ name: 'Likha' }))).toThrow();
    expect(load(heir(), heir(), heir(), heir())).toThrow();
  });
  it('the player hears about a birth and each new stage, and it survives a restart', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    const text = await repoText(kl(4));
    await s.importSave(text);
    expect(s.takeNotices().map((n) => n.type)).toContain('heirBorn');
    expect(s.nameHeir(0, 'Dayaw').ok).toBe(true);
    h.time.pass(3 * D);
    s.tick();
    expect(s.takeNotices().filter((n) => n.type === 'heirGrown')).toEqual([{ type: 'heirGrown', name: 'Dayaw', stage: 'child' }]);
    expect(s.setTutor(0, 'lapuLapu').ok).toBe(true);
    await s.suspend();
    h.time.pass(11 * D);
    const again = h.make();
    await again.start();
    expect(again.takeWelcomeBack()?.family).toEqual([{ type: 'heirGrown', name: 'Dayaw', stage: 'adult' }]);
    expect(kingdomView(G, again.document).heirs[0]?.aptitudes.find((a) => a.id === 'digma')?.taught).toBe(11);
  });
});
const repoText = async (d: SaveDocument): Promise<string> => (await import('../fixtures/game')).repo().exportText(d);
