import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { createNewSaveDocument, type SaveDocument } from '../../application/save-document';
import { H, NO_BONUSES, baseState, GAME_RULES as rules } from '../fixtures/economy';

const doc = (over: Partial<SaveDocument> = {}): SaveDocument =>
  ({ ...createNewSaveDocument(1_000_000, rules, 7, 0), economy: baseState(), ...over });

describe('settleKingdom (SYS §27, Decision 12/14)', () => {
  it('credits min(elapsed, 8 h + 0.5 h x Kamalig L)', () => {
    const r = settleKingdom(doc(), 1_000_000 + 24 * H, rules, NO_BONUSES);
    expect(r.elapsedMs).toBe(24 * H);
    expect(r.creditedMs).toBe(8.5 * H);
    expect(r.document.lastSavedUtcMs).toBe(1_000_000 + 24 * H);
  });
  it('short absences are fully credited and the remainder persists', () => {
    const r = settleKingdom(doc(), 1_000_000 + 7 * 60_000, rules, NO_BONUSES);
    expect(r.creditedMs).toBe(7 * 60_000);
    expect(r.document.settleRemainderMs).toBe(2 * 60_000);
  });
  it('backward clock: zero credit, flag set, lastSavedUtc not lowered, state unchanged', () => {
    const d = doc({ settleRemainderMs: 60_000 });
    const r = settleKingdom(d, 1_000_000 - 5 * H, rules, NO_BONUSES);
    expect(r.clockWentBackwards).toBe(true);
    expect(r.creditedMs).toBe(0);
    expect(r.document.clockChangeFlag).toBe(true);
    expect(r.document.lastSavedUtcMs).toBe(1_000_000);
    expect(r.document.economy).toEqual(d.economy);
    expect(r.document.settleRemainderMs).toBe(60_000);
  });
  it('split sessions equal one session', () => {
    const t0 = 1_000_000;
    const whole = settleKingdom(doc(), t0 + 6 * H, rules, NO_BONUSES).document;
    const a = settleKingdom(doc(), t0 + 2 * H + 123_456, rules, NO_BONUSES).document;
    const b = settleKingdom(a, t0 + 6 * H, rules, NO_BONUSES).document;
    expect(b.economy).toEqual(whole.economy);
    expect(b.settleRemainderMs).toBe(whole.settleRemainderMs);
  });
});
