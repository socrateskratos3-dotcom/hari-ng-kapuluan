import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { Aptitude } from '../../content/court/heirs';
import { likes, marriageBonus, productionBonuses, wed, type Heir, type HeirCard, type Spouse } from '../../core/index';
import { HOPE, NO, YES } from '../../ui/marriage-text';
import { G, T0, fresh, levels } from '../fixtures/game';

const D = 24 * 3_600_000;
const BORN = T0 - 20 * D;
const heir = (over: Partial<Heir> = {}): Heir => ({
  name: 'Likha', parent: null, bornUtcMs: BORN, born: { pamamahala: 60, digma: 40, kalakalan: 50 }, taughtMs: { pamamahala: 0, digma: 0, kalakalan: 0 }, tutor: null, role: null,
  renown: 0, journeys: 0, journey: null, lastBattleUtcMs: null, ...over,
});
const court = (...heirs: Heir[]): SaveDocument => ({ ...levels(fresh(), { bahayHari: 5, tahanan: 5, kamalig: 5 }), heirs });
const DAYAW: Spouse = { name: 'Dayaw', heir: 1, best: 'digma', atUtcMs: T0 };
const card = (seeks: Aptitude, n: number): HeirCard => ({ key: 1, heir: 0, name: 'Likha', renown: 0, title: 0, best: 'digma', seeks, aptitudes: { pamamahala: n, digma: n, kalakalan: n } });
const reads = (d: SaveDocument): SaveDocument => parseSaveDocument(JSON.parse(JSON.stringify(d)), G);

describe('marriage', () => {
  it('writes down a wedding once, with presents and a lasting bonus', () => {
    const d = court(heir());
    const r = wed(G, d, BORN, DAYAW, T0);
    if (!r.ok) throw new Error(r.code);
    expect(r.state.heirs[0]!.spouse).toEqual(DAYAW);
    expect(r.gained).toEqual(G.marriage.gift);
    expect(marriageBonus(G, r.state, 'bakal')).toBe(0.04);
    expect(productionBonuses(G, r.state, T0).bakal - productionBonuses(G, d, T0).bakal).toBeCloseTo(0.04);
    expect(productionBonuses(G, r.state, T0).palay).toBeCloseTo(productionBonuses(G, d, T0).palay);
    expect(wed(G, r.state, BORN, DAYAW, T0).ok).toBe(false);
    expect(kingdomView(G, reads(r.state)).heirs[0]!.spouse).toEqual({ ...DAYAW, bonus: { bakal: 0.04, dangal: 0.04 } });
  });
  it('is only for grown heirs with a name, and only for real matches', () => {
    expect(wed(G, court(heir({ bornUtcMs: T0 - 5 * D })), T0 - 5 * D, DAYAW, T0).ok).toBe(false);
    expect(wed(G, court(heir({ name: null })), BORN, DAYAW, T0).ok).toBe(false);
    expect(wed(G, court(heir()), BORN + 1, DAYAW, T0).ok).toBe(false);
    for (const bad of [{ name: '<b>' }, { heir: 9 }, { best: 'toString' as Aptitude }, { atUtcMs: -1 }]) expect(wed(G, court(heir()), BORN, { ...DAYAW, ...bad }, T0).ok).toBe(false);
  });
  it('a kingdom with a broken marriage is refused, and one without any still opens', () => {
    expect(reads(court(heir())).heirs[0]).not.toHaveProperty('spouse');
    expect(() => reads(court(heir({ spouse: { ...DAYAW, name: 'Nobody' } })))).toThrow();
    expect(() => reads(court(heir({ bornUtcMs: T0 - 5 * D, spouse: DAYAW })))).toThrow();
  });
  it('an heir says yes to someone who is good at what they admire', () => {
    expect(likes(G, card('digma', 0), card('pamamahala', 55))).toBe(true);
    expect(likes(G, card('digma', 0), card('pamamahala', 54))).toBe(false);
    for (const words of [HOPE, YES, NO]) expect(Object.keys(words).sort()).toEqual(['digma', 'kalakalan', 'pamamahala']);
  });
  it('the server uses the same rules as the game', () => {
    const sql = readFileSync(new URL('../../../supabase/marriage.sql', import.meta.url), 'utf8');
    expect(JSON.parse(/rules constant jsonb := '([^']+)'/.exec(sql)?.[1] ?? '')).toEqual({
      names: G.heirs.names, adultMs: G.heirs.stageAtMs.adult, lessonMs: G.heirs.lessonMs, maxTaught: G.heirs.maxTaught, titles: G.deeds.titles, heirs: G.heirs.birthKL.length,
    });
    expect(sql).toContain(`>= ${G.marriage.admires}, false)`);
  });
});
