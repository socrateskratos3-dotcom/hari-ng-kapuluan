import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { bossStages, decide, fightStage, simulate, type SideSetup } from '../../core/index';
import { DECISION } from '../../ui/story-text';
import { BOSS, CHAPTER, STORY, WEATHER, weatherText } from '../../ui/text';
import { G, T0, army, fresh, levels, rich, upgrade, withTroops, won } from '../fixtures/game';

const at = (n: number, kl = 9): SaveDocument => ({ ...withTroops(levels(rich(fresh()), { bahayHari: kl, tahanan: kl, kamalig: kl }, kl), army(300, 300)), stageStars: won(...Array<number>(n).fill(2)) });
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };

describe('Chapter 5', () => {
  const stages = G.battle.stages.filter((d) => d.chapter === 5);
  it('grows a little with each stage, and opens at Kingdom Level 9 after Stage 20', () => {
    const last = G.battle.stages[19]!;
    expect(stages.map((d) => d.stage)).toEqual([21, 22, 23, 24, 25]);
    for (const d of stages) {
      expect(d.enemyTroops).toBe(Math.round(last.enemyTroops * 1.04 ** (d.stage - 20)));
      expect(d.strength).toBeCloseTo(last.strength + 0.02 * (d.stage - 20), 9);
      expect(Object.values(d.mix).reduce((a, b) => a + b)).toBe(100);
    }
    const order = { stage: 21, troops: army(100, 100), formation: 'hanay' as const };
    expect(fightStage(G, at(20, 8), order, T0)).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL', amount: 9 });
    expect(fightStage(G, at(19), order, T0)).toMatchObject({ code: 'STAGE_LOCKED' });
    expect(fightStage(G, at(20), order, T0).ok).toBe(true);
    expect(bossStages(G).slice(0, 5)).toEqual([5, 10, 15, 20, 25]);
  });
  it('is added to older saves, not yet won', () => {
    const d = at(20);
    const old = upgrade({ ...d, challenge: { ...d.challenge, floor: 3, power: [2, 0, 0, 1, 0, 0], beaten: [true, false, false, true, false, false] } }, 36);
    const back = parseSaveDocument(old, G);
    expect(back.stageStars).toEqual(d.stageStars);
    expect(back.choices).toEqual(d.choices);
    expect(back.challenge.floor).toBe(3);
    expect(back.challenge.power.slice(0, 5)).toEqual([2, 0, 0, 1, 0]);
    expect(back.challenge.beaten.slice(0, 5)).toEqual([true, false, false, true, false]);
    expect(back.challenge.hard).toHaveLength(G.battle.stages.length);
  });
  it('has weather that changes both sides alike, and only there', () => {
    const a = { lakas: 40, tatag: 40, liksi: 40, talino: 40, pamumuno: 40 };
    const side: SideSetup = { troops: army(0, 0, 1000), commander: a, lieutenants: [], formation: 'hanay', strength: 1, starving: false, passives: [] };
    const first = (w: boolean): number[] => {
      const rules = w ? G.battle : { ...G.battle, stages: G.battle.stages.map(({ weather: _w, ...d }) => d) };
      return simulate(rules, { stage: 21, player: side }, 3).events.flatMap((e) => (e.type === 'attack' && e.round === 1 ? [e.damage] : []));
    };
    const [mine, theirs] = first(true); const [mineDry, theirsDry] = first(false);
    expect(mine! / mineDry!).toBeCloseTo(0.7, 6); // only archers
    expect(theirs! / theirsDry!).toBeGreaterThan(0.7); expect(theirs! / theirsDry!).toBeLessThan(1); // some archers
    expect(G.battle.stages.filter((d) => d.weather && d.chapter === 5).map((d) => d.stage)).toEqual([21, 22, 23, 24, 25]);
    expect(kingdomView(G, at(20)).stages.map((s) => s.weather !== null).indexOf(true)).toBe(20);
    expect(weatherText(22, { sagwan: 1.25 })).toContain('25% harder');
  });
  it('asks its two choices once, after Stages 23 and 25', () => {
    expect(decide(G, at(22), 'rafts', 1)).toMatchObject({ code: 'CHOICE_LOCKED' });
    expect(decide(G, at(24), 'shore', 1)).toMatchObject({ code: 'CHOICE_LOCKED' });
    const kind = must(decide(G, at(23), 'rafts', 0)).state;
    expect(kind.court.habag).toBe(at(23).court.habag + 5);
    const end = must(decide(G, at(25), 'shore', 1)).state;
    expect(end.ties.ilaya.ugnayan).toBe(at(25).ties.ilaya.ugnayan + 8);
    expect(parseSaveDocument(JSON.parse(JSON.stringify(end)), G).choices.shore).toBe(1);
    for (const c of Object.values(G.story)) expect(c.options.some((o) => !o.cost)).toBe(true);
  });
  it('has words for every stage, boss, weather and choice', () => {
    for (const d of stages) { expect(STORY[d.stage]).toBeDefined(); expect(WEATHER[d.stage]).toBeTruthy(); }
    for (const n of bossStages(G)) expect(BOSS[n]).toBeDefined();
    expect(CHAPTER).toHaveLength(7);
    for (const [id, c] of Object.entries(G.story)) expect(DECISION[id as keyof typeof DECISION].options).toHaveLength(c.options.length);
  });
});
