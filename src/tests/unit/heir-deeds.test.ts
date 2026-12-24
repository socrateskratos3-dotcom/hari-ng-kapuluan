import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import type { JourneyId } from '../../content/court/heir-deeds';
import { bestAptitude, borderCap, borderEnemy, fightBorder, journeyStory, nameSuccessor, productionBonuses, sendHeir, setTutor, titleOf, troopTotal, welcomeHeir, type Heir, type Outcome } from '../../core/index';
import { JOURNEY, TITLES } from '../../ui/heir-text';
import { G, T0, army, fresh, levels, rich, upgrade, withTroops, won, seasoned } from '../fixtures/game';

const D = 24 * 3_600_000;
const H = 3_600_000;
const ok = <X>(r: Outcome<SaveDocument, X>) => { if (!r.ok) throw new Error(r.code); return r; };
const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code!);
const heir = (over: Partial<Heir> = {}): Heir => ({
  name: 'Likha', parent: null, bornUtcMs: T0 - 20 * D, born: { pamamahala: 60, digma: 55, kalakalan: 50 }, taughtMs: { pamamahala: 0, digma: 0, kalakalan: 0 }, tutor: null, role: null,
  renown: 0, journeys: 0, journey: null, lastBattleUtcMs: null, ...over,
});
const court = (...heirs: Heir[]): SaveDocument => ({ ...rich(levels(withTroops(fresh(), army(60, 60, 60)), { bahayHari: 9 }, 1)), stageStars: won(1), heirs });
const valid = (d: SaveDocument): boolean => { try { parseSaveDocument(d, G); return true; } catch { return false; } };

describe('journeys', () => {
  it('cost something, take time and bring one point, respect and gifts', () => {
    const full = court(heir());
    const d = { ...full, economy: { ...full.economy, resources: { ...full.economy.resources, ginto: 500 } } };
    const away = ok(sendHeir(G, d, 0, 'islands', T0)).state;
    expect(away.economy.resources.ginto).toBe(400);
    expect(code(sendHeir(G, away, 0, 'fields', T0))).toBe('HEIR_AWAY');
    expect(code(welcomeHeir(G, away, 0, 0, T0 + 8 * H - 1))).toBe('HEIR_AWAY');
    const r = ok(welcomeHeir(G, away, 0, 0, T0 + 8 * H));
    expect(r.state.heirs[0]).toMatchObject({ journey: null, journeys: 1, renown: 3, born: { kalakalan: 51 } });
    expect(r.state.economy.resources.ginto).toBe(600);
    expect(code(welcomeHeir(G, r.state, 0, 0, T0 + 9 * H))).toBe('NO_HEIR');
    expect(valid(away)).toBe(true);
  });
  it('are for youths only where it is safe, and never for children', () => {
    const youth = court(heir({ bornUtcMs: T0 - 8 * D }));
    expect([code(sendHeir(G, youth, 0, 'fields', T0)), code(sendHeir(G, youth, 0, 'coast', T0))]).toEqual(['ok', 'TOO_YOUNG']);
    expect(code(sendHeir(G, court(heir({ bornUtcMs: T0 - 4 * D })), 0, 'fields', T0))).toBe('TOO_YOUNG');
    expect(code(sendHeir(G, court(heir({ name: null })), 0, 'fields', T0))).toBe('NO_HEIR');
  });
  it('end the lessons but keep what was learned', () => {
    const d = ok(setTutor(G, { ...court(heir()), leader: 'marikit' }, 0, 'bagwis', T0 - 2 * D)).state;
    const away = ok(sendHeir(G, d, 0, 'fields', T0)).state;
    expect(away.heirs[0]).toMatchObject({ tutor: null, taughtMs: { digma: 2 * D } });
    expect(code(setTutor(G, away, 0, 'bagwis', T0))).toBe('HEIR_AWAY');
  });
  it('tell each story in turn, and every story and title has its words', () => {
    const d = court(heir(), heir({ name: 'Dayaw', journeys: 1 }));
    expect([journeyStory(G, d, 0, 'fields'), journeyStory(G, d, 1, 'fields')]).toEqual([0, 0]);
    for (const [id, j] of Object.entries(G.deeds.journeys)) {
      const told = JOURNEY[id as JourneyId].stories;
      expect(told.map((s) => s.options.length), id).toEqual(j.stories.map((s) => s.length));
    }
    for (const t of Object.values(TITLES)) expect(t).toHaveLength(G.deeds.titles.length);
    expect(bestAptitude(G, heir(), T0)).toBe('pamamahala');
  });
});

describe('the border', () => {
  const order = { heir: 0, stage: 1, troops: army(38, 38, 38), formation: 'hanay' as const };
  it('is defended by an adult heir, once a day, with real losses', () => {
    const d = court(heir());
    expect(borderCap(G, d.heirs[0]!, T0)).toBe(115);
    const r = ok(fightBorder(G, d, order, T0));
    expect(r.report.result.winner).toBe('player');
    expect(r.state).toMatchObject({ border: 1, heirs: [{ renown: 3, lastBattleUtcMs: T0 }] });
    expect(troopTotal(r.state.army.available)).toBe(180 - troopTotal(r.report.own.sent) + troopTotal(r.report.own.standing));
    expect(r.state.heroXp).toEqual(d.heroXp);
    expect(code(fightBorder(G, r.state, { ...order, stage: 2 }, T0 + H))).toBe('HEIR_RESTS');
    expect(code(fightBorder(G, r.state, { ...order, stage: 2 }, T0 + 20 * H))).not.toBe('HEIR_RESTS');
    expect(valid({ ...r.state, lastSavedUtcMs: T0 } as SaveDocument)).toBe(true);
  });
  it('refuses the young, the travelling, too many troops and a skipped battle', () => {
    expect(code(fightBorder(G, court(heir({ bornUtcMs: T0 - 8 * D })), order, T0))).toBe('TOO_YOUNG');
    expect(code(fightBorder(G, ok(sendHeir(G, court(heir()), 0, 'fields', T0)).state, order, T0))).toBe('HEIR_AWAY');
    expect(code(fightBorder(G, court(heir()), { ...order, troops: army(60, 56, 0) }, T0))).toBe('OVER_ARMY_CAP');
    expect(code(fightBorder(G, court(heir()), { ...order, stage: 2 }, T0))).toBe('STAGE_LOCKED');
  });
  it('gives nothing for a defeat, and raiders grow', () => {
    const r = ok(fightBorder(G, court(heir()), { ...order, troops: army(1) }, T0));
    expect(r.state).toMatchObject({ border: 0, heirs: [{ renown: 0 }] });
    expect(troopTotal(borderEnemy(G, 20).troops)).toBeGreaterThan(troopTotal(borderEnemy(G, 1).troops));
  });
});

describe('the succession', () => {
  it('needs an adult with a title, and helps the whole kingdom', () => {
    expect(code(nameSuccessor(G, court(heir()), 0, T0))).toBe('NEEDS_TITLE');
    expect(code(nameSuccessor(G, court(heir({ renown: 20, bornUtcMs: T0 - 8 * D })), 0, T0))).toBe('TOO_YOUNG');
    const d = court(heir({ renown: 20 }));
    expect(titleOf(G, d.heirs[0]!)).toBe(2);
    const named = ok(nameSuccessor(G, d, 0, T0)).state;
    expect(productionBonuses(G, named, T0).palay - productionBonuses(G, d, T0).palay).toBeCloseTo(0.02);
    expect(ok(nameSuccessor(G, named, null, T0)).state.successor).toBeNull();
    expect(valid(named)).toBe(true);
  });
  it('is checked in saves', () => {
    expect(valid({ ...court(heir()), successor: 0 })).toBe(false);
    expect(valid({ ...court(heir({ renown: 20 })), successor: 1 })).toBe(false);
    expect(valid({ ...court(heir()), border: 3 })).toBe(false);
    expect(valid(court(heir({ bornUtcMs: T0 - 8 * D, journey: { to: 'coast', startUtcMs: T0, endUtcMs: T0 + 8 * H } })))).toBe(false);
  });
});

it('older saves have heirs who have done nothing yet', () => {
  const d = court(heir());
  const { renown: _r, journeys: _j, journey: _t, lastBattleUtcMs: _b, ...old } = d.heirs[0]!;
  const { successor: _s, border: _o, ...rest } = d;
  expect(parseSaveDocument(upgrade({ ...rest, heirs: [old] }, 27), G)).toEqual(seasoned(d));
});
