import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { PETITIONS } from '../../content/court/petitions';
import { NO_BONUSES, arrivePetitions, currentPetition, judge } from '../../core/index';
import { migrateV2ToV3 } from '../../infrastructure/migrations/v2-to-v3';
import { migrateV3ToV4 } from '../../infrastructure/migrations/v3-to-v4';
import { migrateV4ToV5 } from '../../infrastructure/migrations/v4-to-v5';
import { PETITION } from '../../ui/petition-text';
import { G, T0, fresh, harness, levels, rich } from '../fixtures/game';

const H = 3_600_000;
const at = (court: Partial<SaveDocument['court']>, d = rich(levels(fresh(), { bahayHari: 2 }))): SaveDocument => ({ ...d, court: { ...d.court, ...court } });
const full = { waiting: 3, nextPetitionUtcMs: null };

describe('petitions (SYS §20)', () => {
  it('stay away before Kingdom 2, then one comes at once and one every 8 h up to 3', () => {
    expect(arrivePetitions(G, fresh(), T0).court.waiting).toBe(0);
    const d = arrivePetitions(G, at({}), T0);
    expect(d.court).toMatchObject({ waiting: 1, nextPetitionUtcMs: T0 + 8 * H });
    expect(arrivePetitions(G, d, T0 + 8 * H - 1)).toBe(d);
    expect(arrivePetitions(G, d, T0 + 8 * H).court.waiting).toBe(2);
    expect(arrivePetitions(G, d, T0 + 900 * H).court).toMatchObject(full);
  });
  it('unlock when Bahay-Hari finishes while away, and split sessions agree', () => {
    const d = { ...fresh(), builder: { building: 'bahayHari' as const, toLevel: 2, startUtcMs: T0, endUtcMs: T0 + H, paid: {} } };
    const whole = settleKingdom(d, T0 + 10 * H, G, NO_BONUSES);
    expect(whole.petitions).toBe(2);
    expect(whole.document.court.nextPetitionUtcMs).toBe(T0 + 17 * H);
    let s: SaveDocument = d;
    for (let h = 1; h <= 10; h++) s = settleKingdom(s, T0 + h * H - 5 * (10 - h), G, NO_BONUSES).document;
    expect(s.court).toEqual(whole.document.court);
  });
  it('a judgment pays, rewards, shifts the axis and restarts a stopped timer', () => {
    const r = judge(G, at(full), 'famine', 0, T0);
    if (!r.ok) throw new Error(r.code);
    expect(r.state.economy.resources.palay).toBe(1350);
    expect(r.state.court).toEqual({ habag: 5, judged: 1, waiting: 2, nextPetitionUtcMs: T0 + 8 * H });
    expect(judge(G, r.state, 'famine', 0, T0)).toMatchObject({ code: 'NO_PETITION' });
    const kept = judge(G, at({ waiting: 1, nextPetitionUtcMs: T0 + H }), 'famine', 0, T0);
    expect(kept.ok && kept.state.court.nextPetitionUtcMs).toBe(T0 + H);
  });
  it('loses reward above storage and clamps the axis', () => {
    const r = judge(G, at({ ...full, habag: -98 }), 'famine', 1, T0);
    expect(r.ok && r.verdict).toEqual({ habag: -2, paid: {}, gained: { palay: 0 } });
  });
  it('refuses what cannot be paid, unknown options and an unearned reputation', () => {
    const poor = at(full, levels(fresh(), { bahayHari: 2 }));
    const broke = { ...poor, economy: { ...poor.economy, resources: { ...poor.economy.resources, palay: 100 } } };
    expect(judge(G, broke, 'famine', 0, T0)).toMatchObject({ code: 'NOT_ENOUGH_RESOURCES', missing: { palay: 50 } });
    for (const i of [-1, 3, NaN]) expect(judge(G, at(full), 'famine', i, T0)).toMatchObject({ code: 'NO_PETITION' });
    const chief = { ...full, judged: 11 };
    expect(judge(G, at({ ...chief, habag: -19 }), 'chief', 2, T0)).toMatchObject({ code: 'NEEDS_REPUTATION' });
    expect(judge(G, at({ ...chief, habag: -20 }), 'chief', 2, T0).ok).toBe(true);
    expect(judge(G, at({ ...full, judged: 9, habag: 19 }), 'raider', 2, T0)).toMatchObject({ code: 'NEEDS_REPUTATION' });
  });
  it('every petition has 2-3 options with text, and one that is always possible', () => {
    expect(new Set(PETITIONS.map((p) => p.id)).size).toBe(PETITIONS.length);
    for (const p of G.court.petitions) {
      expect([2, 3]).toContain(p.options.length);
      expect(PETITION[p.id as keyof typeof PETITION].options).toHaveLength(p.options.length);
      expect(p.options.some((o) => !o.cost && !o.needs), p.id).toBe(true);
    }
    expect(currentPetition(G, at({ ...full, judged: PETITIONS.length }))?.id).toBe('famine');
  });
});

describe('the court in saves', () => {
  it('migrates v2 and rejects impossible values', () => {
    const { court: _court, ...rest } = fresh();
    expect(parseSaveDocument(migrateV4ToV5(migrateV3ToV4(migrateV2ToV3({ ...rest, schemaVersion: 2 }))), G)).toEqual(fresh());
    for (const c of [{ habag: 101 }, { habag: 0.5 }, { judged: -1 }, { waiting: 4 }, { waiting: 3, nextPetitionUtcMs: 5 }, { nextPetitionUtcMs: 'x' }]) {
      expect(() => parseSaveDocument(at(c as object), G), JSON.stringify(c)).toThrow();
    }
  });
  it('a judgment survives a restart', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    s.upgrade('bahayHari');
    h.time.pass(6 * 60_000);
    s.tick();
    expect(s.takeNotices().map((n) => n.type)).toEqual(['built', 'petition']);
    expect(s.judge('famine', 1).ok).toBe(true);
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document.court).toEqual(s.document.court);
    expect(again.document.court).toMatchObject({ habag: -5, judged: 1, waiting: 0 });
  });
});
