import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { NO_RANKS, challengeEnemy, challengePrize, checkChallenge, fightChallenge, hardOpen, refreshDay, troopTotal, xpAt, type ChallengeOrder } from '../../core/index';
import { G, T0, army, fresh, upgrade, won } from '../fixtures/game';

const DAY = 86_400_000;
const code = (r: { ok: boolean; code?: string } | undefined): string => (!r || r.ok ? 'ok' : r.code ?? '');
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
/** Kingdom 6 with a veteran army and the first `n` stages won. */
const strong = (n: number, over: Partial<SaveDocument['challenge']> = {}): SaveDocument => {
  const d = fresh();
  const available = army(400, 400, 400, 400);
  return { ...d, facilities: { ...d.facilities, sanayan: 6 }, economy: { ...d.economy, troops: 1600, buildings: { ...d.economy.buildings, bahayHari: 6, tahanan: 6, kamalig: 6, bulwagan: 6 }, resources: { ...d.economy.resources, palay: 500 } },
    army: { available, ranks: NO_RANKS, wounded: [] }, stageStars: won(...Array<number>(n).fill(3)), heroXp: { ...d.heroXp, bagwis: xpAt(G, 30) }, challenge: { ...d.challenge, ...over } };
};
const order = (mode: ChallengeOrder['mode'], stage: number, each = 100): ChallengeOrder => ({ mode, stage, troops: army(each, each, each, each), formation: 'hanay', ally: null });
const weak = (mode: ChallengeOrder['mode'], stage: number): ChallengeOrder => ({ ...order(mode, stage), troops: army(1, 0, 0, 0) });

describe('hard mode', () => {
  it('opens a chapter once it is won in the story, one stage after the other', () => {
    expect([4, 5].map((n) => hardOpen(G, strong(n), 1))).toEqual([false, true]);
    expect(hardOpen(G, strong(5), 2)).toBe(false);
    expect(hardOpen(G, strong(5, { hard: won(1) }), 2)).toBe(true);
    expect(hardOpen(G, strong(5, { hard: won(1, 1, 1, 1, 1) }), 6)).toBe(false);
    expect(hardOpen(G, strong(20), 26)).toBe(false);
  });
  it('has a rule and a stronger enemy for every stage', () => {
    expect(G.challenges.hard.conditions).toHaveLength(G.battle.stages.length);
    expect(challengeEnemy(G, strong(5), 'hard', 2).formation).toBe('pader');
    const few = strong(5);
    expect(checkChallenge(G, few, order('hard', 1, 110), 0)).toMatchObject({ code: 'OVER_ARMY_CAP', amount: Math.floor(577 * 0.7) });
    expect(code(checkChallenge(G, strong(5, { hard: won(1, 1) }), { ...order('hard', 3), ally: 'talaandig' as never }, 0))).toBe('NO_ALLIES_HERE');
  });
  it('pays once in full, then from the repeat allowance, and its losses are real', () => {
    const d = { ...strong(5), sweep: { ...strong(5).sweep, bank: 1 } };
    const r = must(fightChallenge(G, d, order('hard', 1), T0));
    expect(r.report.challenge).toMatchObject({ mode: 'hard', n: 1, boss: null, slow: false });
    expect(r.state.challenge.hard[0]).toBeGreaterThan(0);
    expect(r.state.inventory.husay - d.inventory.husay).toBe(2);
    expect(r.state.army.wounded.length).toBe(1);
    expect(r.state.economy.troops).toBe(troopTotal(r.state.army.available) + troopTotal(r.state.army.wounded[0]!.troops));
    const again = must(fightChallenge(G, r.state, order('hard', 1, 90), T0));
    expect([again.state.sweep.bank, again.state.inventory.husay]).toEqual([0, r.state.inventory.husay]);
    expect(challengePrize(G, again.state, 'hard', 1)).toBeNull();
    expect(parseSaveDocument(r.state, G)).toBeTruthy();
  });
  it('a swift stage won too late gives nothing', () => {
    const d = strong(5, { hard: won(1, 1, 1, 1) });
    const slow = { ...G, challenges: { ...G.challenges, swiftRounds: 0 } };
    const r = must(fightChallenge(slow, d, order('hard', 5, 140), T0));
    expect(r.report.result.winner).toBe('player');
    expect([r.report.challenge?.slow, r.report.challenge?.prize, r.state.challenge.hard[4]]).toEqual([true, null, 0]);
  });
});

describe('the endless watchtower', () => {
  it('climbs one floor at a time, hurts nobody, and only defeats cost a try', () => {
    expect(code(checkChallenge(G, strong(4), order('tower', 1), 0))).toBe('STAGE_LOCKED');
    const d = strong(5);
    expect(code(checkChallenge(G, d, order('tower', 2), 0))).toBe('STAGE_LOCKED');
    const up = must(fightChallenge(G, d, order('tower', 1), T0));
    expect([up.state.challenge.floor, up.state.challenge.tries, up.state.army]).toEqual([1, 5, d.army]);
    const down = must(fightChallenge(G, d, weak('tower', 1), T0));
    expect([down.state.challenge.floor, down.state.challenge.tries, down.state.army, down.report.challenge?.prize]).toEqual([0, 4, d.army, null]);
    expect(code(checkChallenge(G, strong(5, { tries: 0 }), order('tower', 1), 0))).toBe('NO_TRIES');
  });
  it('grows without end: every floor is stronger, and bosses take turns on each fifth', () => {
    const d = strong(5);
    for (let n = 1; n < G.challenges.tower.top; n++) {
      const [a, b] = [challengeEnemy(G, d, 'tower', n), challengeEnemy(G, d, 'tower', n + 1)];
      expect(troopTotal(b.troops)).toBeGreaterThan(troopTotal(a.troops));
      expect(b.strength).toBeGreaterThan(a.strength);
      expect(a.active !== undefined).toBe(n % 5 === 0);
    }
    const at = (n: number) => must(fightChallenge(G, strong(5, { floor: n - 1 }), weak('tower', n), T0)).report.challenge?.boss;
    expect([5, 10, 15, 20, 25, 30, 35, 36].map(at)).toEqual([5, 10, 15, 20, 25, 30, 35, null]);
  });
});

describe('rematches', () => {
  it('open with each boss, pay once a week, and return stronger', () => {
    const d = strong(5);
    expect(code(checkChallenge(G, d, order('rematch', 10), 0))).toBe('STAGE_LOCKED');
    expect(code(checkChallenge(G, d, order('rematch', 4), 0))).toBe('STAGE_LOCKED');
    const r = must(fightChallenge(G, d, order('rematch', 5, 140), T0));
    expect(r.state.challenge).toMatchObject({ power: [1, 0, 0, 0, 0, 0, 0], beaten: [true, false, false, false, false, false, false], tries: 5 });
    expect(r.state.inventory).toMatchObject({ husay: 3, aralLarge: 1 });
    expect(code(checkChallenge(G, r.state, order('rematch', 5), 0))).toBe('BEATEN_THIS_WEEK');
    expect(challengeEnemy(G, r.state, 'rematch', 5).strength).toBeGreaterThan(challengeEnemy(G, d, 'rematch', 5).strength);
    const tomorrow = refreshDay(G, { ...r.state, challenge: { ...r.state.challenge, tries: 1 } }, T0 + DAY, 1).state;
    expect(tomorrow.challenge.tries).toBe(5);
    const later = refreshDay(G, r.state, T0 + 7 * DAY, 1).state;
    expect([later.challenge.beaten[0], later.challenge.power[0]]).toEqual([false, 1]);
  });
});

it('the view shows what is open, and older saves gain everything unopened', () => {
  const v = kingdomView(G, strong(5)).challenges;
  expect([v.hard[0]?.open, v.tower.open, v.tower.ahead.length, v.rematches.map((b) => b.open)]).toEqual([true, true, 5, [true, false, false, false, false, false, false]]);
  const { challenge, festival, banner, ...old } = strong(5);
  const up = parseSaveDocument(upgrade(old, 25), G);
  expect([up.challenge, up.festival, up.banner]).toEqual([challenge, festival, banner]);
});

it('refuses saves that skip the rules', () => {
  const bad = (d: SaveDocument) => expect(() => parseSaveDocument(d, G)).toThrow();
  bad(strong(4, { floor: 1 })); bad(strong(5, { tries: 6 })); bad(strong(5, { hard: won(0, 3) })); bad(strong(5, { power: [0, 1, 0, 0, 0, 0] })); bad(strong(5, { beaten: [true, false, false, false, false, false] })); bad(strong(5, { floor: 201 }));
});
