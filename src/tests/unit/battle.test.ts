import { describe, expect, it } from 'vitest';
import { allocateByMix, buildStageEnemy, createPrng, enemyCommanderAttribute, enemyStrength, enemyTroopTotal, simulate, splitCasualties, woundedOf, BattleInputError } from '../../core/battle';
import { resolveBattle, commanderAttack, commanderDefense, matchup, starsFor } from '../../core/battle/simulate';
import { RULES, input, player } from '../fixtures/battle';
import { TROOP_TYPES } from '../../core/battle';
import type { SideSetup } from '../../core/battle';

const dakila = { lakas: 66.4, liksi: 66.4, tatag: 41, talino: 41, pamumuno: 0 };
const noSk = { active: undefined };

describe('approved mechanics (SYS §14–§18)', () => {
  it('counter cycle', () => {
    expect(matchup(RULES, 'bantay', 'talim')).toBe(1.25);
    expect(matchup(RULES, 'talim', 'mamamana')).toBe(1.25);
    expect(matchup(RULES, 'mamamana', 'sagwan')).toBe(1.25);
    expect(matchup(RULES, 'sagwan', 'bantay')).toBe(1.25);
    expect(matchup(RULES, 'talim', 'bantay')).toBe(0.8);
    expect(matchup(RULES, 'bantay', 'bantay')).toBe(1);
    expect(matchup(RULES, 'bantay', 'mamamana')).toBe(1);
  });
  it('commander and lieutenant contributions', () => {
    const s = player({ commander: dakila });
    expect(commanderAttack(RULES, s)).toBeCloseTo(1.1992, 3);
    expect(commanderDefense(RULES, s)).toBeCloseTo(1.123, 3);
    const lt = { lakas: 10, liksi: 10, tatag: 20, talino: 20, pamumuno: 0 };
    const w = player({ commander: dakila, lieutenants: [lt, lt] });
    expect(commanderAttack(RULES, w)).toBeCloseTo(1 + 0.0015 * (132.8 + 0.5 * 40), 9);
    expect(commanderDefense(RULES, w)).toBeCloseTo(1 + 0.0015 * (82 + 0.5 * 80), 9);
  });
  it('enemy scaling formulas and Stage 1–20 content, and Chapters 5 and 6 after it', () => {
    expect([1, 2, 3, 4].map((s) => enemyTroopTotal(RULES, s))).toEqual([75, 165, 182, 200]);
    expect([1, 2, 3, 4].map((s) => enemyStrength(RULES, s))).toEqual([1, 1.05, 1.1, 1.15].map((x) => expect.closeTo(x, 9)));
    expect([1, 2, 3, 4].map((s) => enemyCommanderAttribute(RULES, s))).toEqual([12, 14.5, 17, 19.5]);
    for (const d of RULES.stages) {
      if (d.chapter < 5) expect(d.enemyTroops).toBe(enemyTroopTotal(RULES, d.stage));
      expect(Object.values(d.mix).reduce((a, b) => a + b, 0)).toBe(100);
      const e = buildStageEnemy(RULES, d.stage);
      expect(Object.values(e.troops).reduce((a, b) => a + b, 0)).toBe(d.enemyTroops);
      expect(e.commander.lakas).toBe((12 + 2.5 * (d.stage - 1)) * (d.boss ? 1.3 : 1));
    }
    expect(RULES.stages.map((s) => s.stage)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(() => buildStageEnemy(RULES, 31)).toThrow();
  });
  it('the Stage 5 boss: attributes x1.3, HP x1.25 and one Active skill in rounds 2 and 6', () => {
    const boss = buildStageEnemy(RULES, 5);
    expect(boss.commander.lakas).toBeCloseTo(22 * 1.3, 9);
    expect(boss).toMatchObject({ hpBonus: 0.25, strength: 1.2, active: { id: 'daluyong' } });
    expect(buildStageEnemy(RULES, 4)).not.toHaveProperty('active');
    const r = resolveBattle(RULES, input(boss, player(), 5), 7);
    expect(r.events.filter((e) => e.type === 'skill' && e.side === 'enemy').map((e) => e.type === 'skill' && [e.round, e.effect])).toEqual(r.rounds >= 6 ? [[2, 0.2], [6, 0.2]] : [[2, 0.2]]);
    expect(r.events[0]).toMatchObject({ enemy: { hpPct: 1 } });
    // Extra HP means fewer losses from the same first blow.
    const first = (e: typeof boss): number => { const a = resolveBattle(RULES, input(e, player(), 5), 7).events.find((x) => x.type === 'attack' && x.side === 'player'); return a?.type === 'attack' ? Object.values(a.losses).reduce((x, y) => x + y, 0) : 0; };
    expect(first({ ...boss, hpBonus: 0 }) / first(boss)).toBeCloseTo(1.25, 0);
    expect(() => simulate(RULES, { stage: 1, player: { ...player(), hpBonus: 1 } }, 1)).toThrow(BattleInputError);
  });
  it('troop stats and formations', () => {
    expect(RULES.troopStats.bantay).toEqual({ atk: 8, def: 14, hp: 120 });
    expect(RULES.formations.sibat).toEqual({ atk: 0.15, def: -0.1 });
    expect(RULES.formations.pader).toEqual({ atk: -0.1, def: 0.15 });
  });
  it('SYS §16 worked example, Stage 3 round 1 (rand=1, no skills)', () => {
    const p = player({ commander: dakila, formation: 'sibat', ...noSk });
    const e = buildStageEnemy(RULES, 3);
    expect(e.troops).toEqual({ bantay: 73, talim: 73, mamamana: 36, sagwan: 0 });
    // one-round rules with a fixed roll of 1.00
    const r = { ...RULES, maxRounds: 1, damageRollMin: 1, damageRollMax: 1 };
    const out = resolveBattle(r, input(e, p), 1);
    const atk = out.events.find((x) => x.type === 'attack' && x.side === 'player');
    if (atk?.type !== 'attack') throw new Error();
    expect(atk.damage).toBeGreaterThan(5500);
    expect(atk.damage).toBeLessThan(5545); // ≈ 5,523
    expect(out.enemy.lost.bantay + out.enemy.lost.talim + out.enemy.lost.mamamana).toBeGreaterThanOrEqual(50);
    expect(out.enemy.lost.bantay + out.enemy.lost.talim + out.enemy.lost.mamamana).toBeLessThanOrEqual(52);
  });
  it('ten-round maximum', () => {
    const weak = (s: SideSetup): SideSetup => ({ ...s, troops: { bantay: 100000, talim: 0, mamamana: 0, sagwan: 0 } });
    const r = resolveBattle(RULES, input(weak(buildStageEnemy(RULES, 1)), weak(player())), 3);
    expect(r.rounds).toBeLessThanOrEqual(10);
    const tough = { ...RULES, damageRollMin: 1, damageRollMax: 1 };
    const t = resolveBattle(tough, input({ ...player(), troops: { bantay: 5000, talim: 0, mamamana: 0, sagwan: 0 } }, player({ troops: { bantay: 5000, talim: 0, mamamana: 0, sagwan: 0 } })), 1);
    expect(t.rounds).toBe(10);
    expect(t.reason).toBe('round_limit');
    expect(t.winner).toBe('enemy'); // identical sides → tie → defender
  });
  it('victory and defeat', () => {
    expect(resolveBattle(RULES, input(buildStageEnemy(RULES, 1)), 7).winner).toBe('player');
    const small = player({ troops: { bantay: 5, talim: 0, mamamana: 0, sagwan: 0 } });
    const d = resolveBattle(RULES, input(buildStageEnemy(RULES, 4), small), 7);
    expect(d.winner).toBe('enemy');
    expect(d.stars).toBe(0);
    expect(d.reason).toBe('elimination');
  });
  it('star eligibility', () => {
    expect(starsFor(RULES, false, 0.9, 1)).toBe(0);
    expect(starsFor(RULES, true, 0.59, 3)).toBe(1);
    expect(starsFor(RULES, true, 0.6, 7)).toBe(2);
    expect(starsFor(RULES, true, 0.6, 6)).toBe(3);
    expect(starsFor(RULES, true, 0.59, 6)).toBe(1);
  });
  it('formations change outcome in the expected direction', () => {
    const e = buildStageEnemy(RULES, 3);
    const hp = (f: 'hanay' | 'pader' | 'sibat') => resolveBattle(RULES, input(e, player({ formation: f })), 5);
    expect(hp('sibat').rounds).toBeLessThanOrEqual(hp('hanay').rounds);
    expect(hp('pader').rounds).toBeGreaterThanOrEqual(hp('hanay').rounds);
  });
  it('Sugod (round 2 and 6 only) raises damage; starving lowers it (morale not stacked)', () => {
    const e = buildStageEnemy(RULES, 3);
    const withS = resolveBattle(RULES, input(e), 11);
    const skills = withS.events.filter((x) => x.type === 'skill');
    expect(skills.every((x) => x.type === 'skill' && (x.round === 2 || x.round === 6))).toBe(true);
    expect(skills[0]).toMatchObject({ skill: 'sugod', effect: 0.3 });
    const none = resolveBattle(RULES, input(e, player({ active: undefined })), 11);
    expect(withS.player.hpPct).toBeGreaterThan(none.player.hpPct);
    const starve = resolveBattle(RULES, input(e, player({ starving: true })), 11);
    expect(starve.player.hpPct).toBeLessThan(withS.player.hpPct);
  });
  it('lieutenant passive counts at 50%', () => {
    const e = buildStageEnemy(RULES, 3);
    const mk = (holder: 'commander' | 'lieutenant') => resolveBattle({ ...RULES, maxRounds: 1 }, input(e, player({ ...noSk, passives: [{ id: 'tapang', level: 1, rarityScale: 1, holder }] })), 2).enemy.hpPct;
    const base = resolveBattle({ ...RULES, maxRounds: 1 }, input(e, player(noSk)), 2).enemy.hpPct;
    expect(base - mk('lieutenant')).toBeCloseTo((base - mk('commander')) / 2, 1);
  });
});

describe('determinism and event log', () => {
  const e = buildStageEnemy(RULES, 4);
  it('same seed gives identical results; different seeds are each reproducible', () => {
    for (const seed of [1, 2, 99, 123456]) {
      expect(resolveBattle(RULES, input(e), seed)).toEqual(resolveBattle(RULES, input(e), seed));
    }
    expect(createPrng(1).next()).not.toBe(createPrng(2).next());
  });
  it('inputs are not mutated', () => {
    const i = input(buildStageEnemy(RULES, 2));
    const before = JSON.stringify(i);
    resolveBattle(RULES, i, 4);
    expect(JSON.stringify(i)).toBe(before);
  });
  it('event log is consistent with the final result', () => {
    const r = resolveBattle(RULES, input(e), 42);
    const end = r.events[r.events.length - 1]!;
    expect(end).toMatchObject({ type: 'battle_end', winner: r.winner, rounds: r.rounds, stars: r.stars });
    const lost = { player: 0, enemy: 0 };
    for (const ev of r.events) if (ev.type === 'attack') lost[ev.side === 'player' ? 'enemy' : 'player'] += Object.values(ev.losses).reduce((a, b) => a + b, 0);
    expect(lost.player).toBe(Object.values(r.player.lost).reduce((a, b) => a + b, 0));
    expect(lost.enemy).toBe(Object.values(r.enemy.lost).reduce((a, b) => a + b, 0));
    expect(r.events.filter((x) => x.type === 'round_end')).toHaveLength(r.rounds);
    const last = [...r.events].reverse().find((x) => x.type === 'round_end');
    if (last?.type !== 'round_end') throw new Error();
    expect(last.player.troops).toEqual(r.player.remainingTroops);
    expect(last.enemy.hpPct).toBe(r.enemy.hpPct);
  });
  it('troops are conserved: remaining + lost = start', () => {
    const r = resolveBattle(RULES, input(e), 8);
    for (const t of ['bantay', 'talim', 'mamamana', 'sagwan'] as const) {
      expect(r.player.remainingTroops[t] + r.player.lost[t]).toBe(r.player.startTroops[t]);
      expect(r.player.wounded[t] + r.player.dead[t]).toBe(r.player.lost[t]);
    }
  });
});

describe('result contract (schema v1)', () => {
  it('echoes schemaVersion and stage from the input', () => {
    const r = resolveBattle(RULES, input(buildStageEnemy(RULES, 3), player(), 3), 1);
    expect(r.schemaVersion).toBe(1);
    expect(r.stage).toBe(3);
    expect(resolveBattle(RULES, input(buildStageEnemy(RULES, 1), player(), 1), 1).stage).toBe(1);
  });
  it('battle_end.stars is 0|1|2|3 and equals result.stars', () => {
    for (const [st, tr] of [[1, 150], [4, 5]] as const) {
      const r = resolveBattle(RULES, input(buildStageEnemy(RULES, st), player({ troops: { bantay: tr, talim: 0, mamamana: 0, sagwan: 0 } }), st), 3);
      const end = r.events[r.events.length - 1]!;
      if (end.type !== 'battle_end') throw new Error();
      const s: 0 | 1 | 2 | 3 = end.stars; // compile-time: exact union
      expect([0, 1, 2, 3]).toContain(s);
      expect(s).toBe(r.stars);
    }
  });
});

describe('PROVISIONAL — NOT CANON assumptions', () => {
  it('mix allocation (largest remainder) matches SYS example', () => {
    expect(allocateByMix(182, { bantay: 40, talim: 40, mamamana: 20, sagwan: 0 })).toEqual({ bantay: 73, talim: 73, mamamana: 36, sagwan: 0 });
    expect(allocateByMix(75, { bantay: 40, talim: 40, mamamana: 20, sagwan: 0 })).toEqual({ bantay: 30, talim: 30, mamamana: 15, sagwan: 0 });
  });
  it('PRNG is mulberry32, in [0,1), and fixed for a seed', () => {
    const a = createPrng(12345);
    const v = [a.next(), a.next(), a.next()];
    expect(v.every((x) => x >= 0 && x < 1)).toBe(true);
    const b = createPrng(12345);
    expect([b.next(), b.next(), b.next()]).toEqual(v);
  });
  it('draw order: two draws per round, player then enemy', () => {
    const r = resolveBattle(RULES, input(buildStageEnemy(RULES, 4)), 77);
    const p = createPrng(77);
    const rs = r.events.filter((x) => x.type === 'round_start');
    for (const ev of rs) {
      if (ev.type !== 'round_start') continue;
      expect(ev.playerRoll).toBeCloseTo(0.95 + 0.1 * p.next(), 12);
      expect(ev.enemyRoll).toBeCloseTo(0.95 + 0.1 * p.next(), 12);
    }
  });
});

const tc = (bantay: number, talim = 0, mamamana = 0, sagwan = 0) => ({ bantay, talim, mamamana, sagwan });
const sum = (c: Record<string, number>) => Object.values(c).reduce((a, b) => a + b, 0);

describe('Decision 23.3 casualties (total-based, largest remainder)', () => {
  it('total rounds half up', () => {
    expect([0, 1, 2, 3, 4, 22, 53].map((n) => woundedOf(n, 75))).toEqual([0, 1, 2, 2, 3, 17, 40]);
  });
  it('worked examples from the proposal', () => {
    expect(splitCasualties(tc(1, 1, 1), 75).wounded).toEqual(tc(1, 1, 0));
    expect(splitCasualties(tc(4, 4, 2), 75).wounded).toEqual(tc(3, 3, 2));
    expect(splitCasualties(tc(2, 1), 75).wounded).toEqual(tc(1, 1));
    expect(splitCasualties(tc(3, 3, 3), 75).wounded).toEqual(tc(3, 2, 2));
    expect(splitCasualties(tc(23, 23, 15), 75).wounded).toEqual(tc(18, 17, 11));
    expect(splitCasualties(tc(1), 75).wounded).toEqual(tc(1));
    expect(splitCasualties(tc(5), 75).wounded).toEqual(tc(4));
  });
  it('equal remainders: larger loss count first, then canonical order', () => {
    // 2 wounded total for 1/1/1: equal remainders and equal losses → Bantay, Talim
    expect(splitCasualties(tc(1, 1, 1, 1), 75).wounded).toEqual(tc(1, 1, 1, 0)); // total 3
    // remainders equal (.25 each: 5→3.75? use 7/3/7 → .25,.25,.25); larger loss count wins over order
    const r = splitCasualties(tc(3, 7, 3), 75); // exact 2.25, 5.25, 2.25; total 13*.75=9.75→10 → floors 2+5+2=9, one extra
    expect(r.wounded).toEqual(tc(2, 6, 2));
  });
  it('zero and full losses', () => {
    expect(splitCasualties(tc(0), 75)).toEqual({ wounded: tc(0), dead: tc(0) });
    const full = splitCasualties(tc(10, 10, 10, 10), 75); // 40 lost → 30 wounded; exact 7.5 each, 2 extra to Bantay, Talim
    expect(full.wounded).toEqual(tc(8, 8, 7, 7));
    expect(full.dead).toEqual(tc(2, 2, 3, 3));
  });
  it('conserves counts for every small mixed combination', () => {
    for (let a = 0; a <= 6; a++) for (let b = 0; b <= 6; b++) for (let c = 0; c <= 6; c++) for (let d = 0; d <= 2; d++) {
      const lost = tc(a, b, c, d);
      const { wounded, dead } = splitCasualties(lost, 75);
      expect(sum(wounded)).toBe(woundedOf(a + b + c + d, 75));
      for (const t of TROOP_TYPES) {
        expect(wounded[t] + dead[t]).toBe(lost[t]);
        expect(wounded[t]).toBeGreaterThanOrEqual(0);
        expect(dead[t]).toBeGreaterThanOrEqual(0);
        expect(wounded[t]).toBeGreaterThanOrEqual(Math.floor((lost[t] * 3) / 4));
      }
    }
  });
});

describe('Decision 23.2 defender and tie resolution', () => {
  const fixed = { ...RULES, damageRollMin: 1, damageRollMax: 1 };
  it('exact HP tie at round limit goes to the enemy, 0 stars', () => {
    const side = (): ReturnType<typeof player> => player({ troops: tc(5000), active: undefined });
    const r = resolveBattle(fixed, input(side(), side()), 1);
    expect(r.reason).toBe('round_limit');
    expect(r.player.hpPct).toBe(r.enemy.hpPct);
    expect(r.winner).toBe('enemy');
    expect(r.stars).toBe(0);
  });
  it('HP% is the exact whole-number ratio whatever the enemy strength, so equal ratios tie exactly', () => {
    const base = (c: Record<string, number>) => TROOP_TYPES.reduce((n, t) => n + c[t]! * RULES.troopStats[t].hp, 0);
    for (let seed = 1; seed <= 200; seed++) for (const stage of [2, 3, 4]) {
      const r = resolveBattle({ ...RULES, maxRounds: 3 }, input(buildStageEnemy(RULES, stage)), seed);
      expect(r.enemy.hpPct).toBe(base(r.enemy.remainingTroops) / base(r.enemy.startTroops));
    }
  });
  it('mutual elimination is an enemy victory', () => {
    const side = (): ReturnType<typeof player> => player({ troops: tc(10), active: undefined, commander: { lakas: 1e6, tatag: 8, liksi: 1e6, talino: 8, pamumuno: 8 } });
    const r = resolveBattle(fixed, input(side(), side()), 1);
    expect(r.reason).toBe('elimination');
    expect(r.player.hpPct).toBe(0);
    expect(r.enemy.hpPct).toBe(0);
    expect(r.winner).toBe('enemy');
    expect(r.stars).toBe(0);
  });
  it('one-sided elimination: survivor wins', () => {
    const win = resolveBattle(RULES, input(buildStageEnemy(RULES, 1)), 7);
    expect(win.enemy.hpPct).toBe(0);
    expect(win.winner).toBe('player');
    const lose = resolveBattle(RULES, input(buildStageEnemy(RULES, 4), player({ troops: tc(5) })), 7);
    expect(lose.player.hpPct).toBe(0);
    expect(lose.winner).toBe('enemy');
  });
  it('higher HP% at the round limit wins', () => {
    const r = resolveBattle({ ...fixed, maxRounds: 1 }, input(player({ troops: tc(5000), active: undefined }), player({ troops: tc(9000), active: undefined })), 1);
    expect(r.reason).toBe('round_limit');
    expect(r.winner).toBe(r.player.hpPct > r.enemy.hpPct ? 'player' : 'enemy');
  });
});

describe('Decision 23.1 public API', () => {
  it('builds the stage enemy and echoes the stage', () => {
    for (const stage of [1, 2, 3, 4]) {
      const pub = simulate(RULES, { stage, player: player() }, 9);
      expect(pub.stage).toBe(stage);
      expect(pub.enemy.startTroops).toEqual(buildStageEnemy(RULES, stage).troops);
      expect(pub).toEqual(resolveBattle(RULES, input(buildStageEnemy(RULES, stage), player(), stage), 9));
    }
  });
  it('is deterministic for identical input and seed', () => {
    expect(simulate(RULES, { stage: 3, player: player() }, 5)).toEqual(simulate(RULES, { stage: 3, player: player() }, 5));
  });
  it('has no way to supply an enemy: extra properties are ignored', () => {
    const sneaky = { stage: 1, player: player(), enemy: buildStageEnemy(RULES, 4) } as never;
    expect(simulate(RULES, sneaky, 1).enemy.startTroops).toEqual(buildStageEnemy(RULES, 1).troops);
  });
});

describe('public input validation', () => {
  const code = (stage: unknown, p: unknown): string | undefined => {
    try { simulate(RULES, { stage, player: p } as never, 1); } catch (e) { return e instanceof BattleInputError ? e.code : 'OTHER'; }
    return undefined;
  };
  it('accepts a valid input', () => expect(code(1, player())).toBeUndefined());
  it('rejects invalid stages', () => {
    for (const st of [0, 31, 99, -1, 1.5, NaN, '1']) expect(code(st, player())).toBe('INVALID_STAGE');
  });
  it('rejects bad troop counts', () => {
    expect(code(1, player({ troops: tc(-5, 10) }))).toBe('INVALID_TROOP_COUNT');
    expect(code(1, player({ troops: tc(10.5) }))).toBe('INVALID_TROOP_COUNT');
    expect(code(1, player({ troops: tc(NaN) }))).toBe('NON_FINITE_VALUE');
    expect(code(1, player({ troops: tc(Infinity) }))).toBe('NON_FINITE_VALUE');
    expect(code(1, player({ troops: tc(0) }))).toBe('EMPTY_ARMY');
  });
  it('rejects non-finite attributes', () => {
    const c = { lakas: NaN, tatag: 8, liksi: 12, talino: 8, pamumuno: 8 };
    expect(code(1, player({ commander: c }))).toBe('NON_FINITE_VALUE');
    expect(code(1, player({ lieutenants: [{ ...c, lakas: 1, tatag: Infinity }] }))).toBe('NON_FINITE_VALUE');
  });
  it('rejects skill levels outside 1–5 and bad skills', () => {
    const act = (level: number, rarityScale = 1) => player({ active: { id: 'sugod', level, rarityScale } });
    for (const lv of [0, -9, 6, 1.5]) expect(code(1, act(lv))).toBe('INVALID_SKILL');
    expect(code(1, act(1, 0))).toBe('INVALID_SKILL');
    expect(code(1, act(NaN))).toBe('NON_FINITE_VALUE');
    for (const lv of [1, 5]) expect(code(1, act(lv))).toBeUndefined();
    expect(code(1, player({ active: { id: 'nope', level: 1, rarityScale: 1 } as never }))).toBe('INVALID_SKILL');
  });
  it('rejects inconsistent player configuration', () => {
    expect(code(1, player({ strength: 1.1 }))).toBe('INVALID_CONFIGURATION');
    expect(code(1, player({ formation: 'x' as never }))).toBe('INVALID_CONFIGURATION');
    const lt = { lakas: 1, tatag: 1, liksi: 1, talino: 1, pamumuno: 1 };
    expect(code(1, player({ lieutenants: [lt, lt, lt] }))).toBe('INVALID_CONFIGURATION');
    expect(code(1, player({ passives: [{ id: 'tapang', level: 1, rarityScale: 1, holder: 'lieutenant' }] }))).toBe('INVALID_CONFIGURATION');
  });
  it('rejects inherited property names and malformed shapes with typed errors', () => {
    for (const k of ['toString', 'constructor', '__proto__']) {
      expect(code(1, player({ formation: k as never }))).toBe('INVALID_CONFIGURATION');
      expect(code(1, player({ active: { id: k, level: 1, rarityScale: 1 } as never }))).toBe('INVALID_SKILL');
    }
    for (const bad of [undefined, null, 5, {}, { ...player(), lieutenants: undefined }, { ...player(), passives: null }]) {
      expect(code(1, bad)).toBe('INVALID_CONFIGURATION');
    }
    expect(code(1, player({ troops: tc(2 ** 60) }))).toBe('INVALID_TROOP_COUNT');
  });
  it('errors carry the failing field', () => {
    try { simulate(RULES, { stage: 1, player: player({ troops: tc(-1, 5) }) }, 1); } catch (e) {
      expect((e as BattleInputError).field).toBe('player.troops.bantay');
      return;
    }
    throw new Error('expected rejection');
  });
});

describe('Decision 23.4 deployed-army HP% for stars', () => {
  it('hpPct is measured over the deployed army only; troops lost this battle reduce it', () => {
    const r = simulate(RULES, { stage: 3, player: player({ troops: tc(150, 150, 100) }) }, 42);
    const stats = RULES.troopStats;
    const pool = (c: Record<string, number>) => c.bantay! * stats.bantay.hp + c.talim! * stats.talim.hp + c.mamamana! * stats.mamamana.hp;
    expect(r.player.hpPct).toBeCloseTo(pool(r.player.remainingTroops) / pool(r.player.startTroops), 12);
    expect(r.player.hpPct).toBeLessThan(1);
    expect(r.stars).toBe(3);
  });
  it('troops held back (previously wounded) do not enter the ratio: the same deployed army gives the same HP%', () => {
    // Previously wounded troops are not part of the deployed input; the public input has no field for them.
    const a = simulate(RULES, { stage: 2, player: player({ troops: tc(100, 100, 60) }) }, 3);
    const b = simulate(RULES, { stage: 2, player: player({ troops: tc(100, 100, 60) }) }, 3);
    expect(a.player.hpPct).toBe(b.player.hpPct);
    expect(a.player.startTroops).toEqual(tc(100, 100, 60));
  });
  it('wounded this battle count as lost: remaining + lost = start (wounded are not survivors)', () => {
    const r = simulate(RULES, { stage: 3, player: player({ troops: tc(150, 150, 100) }) }, 42);
    for (const t of TROOP_TYPES) expect(r.player.remainingTroops[t] + r.player.lost[t]).toBe(r.player.startTroops[t]);
  });
});
