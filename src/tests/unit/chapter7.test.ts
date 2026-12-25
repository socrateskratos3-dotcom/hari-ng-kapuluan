import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { decide, fightStage, type SideSetup } from '../../core/index';
import { resolveBattle } from '../../core/battle/simulate';
import type { FormationId } from '../../content/battle/types';
import { BOSS, STORY, WEATHER, fogText } from '../../ui/text';
import { G, T0, army, fresh, levels, rich, upgrade, withTroops, won } from '../fixtures/game';

const at = (n: number, kl = 10): SaveDocument => ({ ...withTroops(levels(rich(fresh()), { bahayHari: kl, tahanan: kl, kamalig: kl }, kl), army(300, 300)), stageStars: won(...Array<number>(n).fill(2)) });
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const a = { lakas: 40, tatag: 40, liksi: 40, talino: 40, pamumuno: 40 };
const side = (formation: FormationId): SideSetup => ({ troops: army(500, 500, 100), commander: a, lieutenants: [], formation, strength: 1, starving: false, passives: [] });

describe('Chapter 7', () => {
  const stages = G.battle.stages.filter((d) => d.chapter === 7);
  it('grows like Chapters 5 and 6, and opens at Kingdom Level 10 after Stage 30', () => {
    const last = G.battle.stages[19]!;
    expect(stages.map((d) => d.stage)).toEqual([31, 32, 33, 34, 35]);
    for (const d of stages) {
      expect(d.enemyTroops).toBe(Math.round(last.enemyTroops * 1.04 ** (d.stage - 20)));
      expect(d.strength).toBeCloseTo(last.strength + 0.02 * (d.stage - 20), 9);
      expect(Object.values(d.mix).reduce((x, y) => x + y)).toBe(100);
      expect(STORY[d.stage]).toBeDefined(); expect(WEATHER[d.stage]).toBeTruthy();
    }
    const order = { stage: 31, troops: army(100, 100), formation: 'hanay' as const };
    expect(fightStage(G, at(30, 9), order, T0)).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL', amount: 10 });
    expect(fightStage(G, at(29), order, T0)).toMatchObject({ code: 'STAGE_LOCKED' });
    expect(fightStage(G, at(30), order, T0).ok).toBe(true);
    expect(BOSS[35]).toBeDefined();
  });
  it('hides the enemy from the visitors only, and a line sees better', () => {
    const run = (formation: FormationId, clear: boolean) => {
      const rules = clear ? { ...G.battle, stages: G.battle.stages.map(({ fog: _f, ...d }) => d) } : G.battle;
      const events = resolveBattle(rules, { stage: 33, player: side(formation), enemy: side('hanay') }, 3).events;
      const first = (who: 'player' | 'enemy') => events.flatMap((e) => (e.type === 'attack' && e.side === who ? [e.damage] : []))[0]!;
      return { fog: events.flatMap((e) => (e.type === 'fog' ? [[e.round, e.hit]] : [])), mine: first('player'), theirs: first('enemy') };
    };
    expect(run('sibat', false).fog).toEqual([[1, 0.5], [2, 0.5], [3, 0.5]]);
    expect(run('hanay', false).fog).toEqual([[1, 0.9], [2, 0.9], [3, 0.9]]);
    expect(run('sibat', true).fog).toEqual([]);
    expect(run('sibat', false).mine / run('sibat', true).mine).toBeCloseTo(0.5, 9);
    expect(run('hanay', false).mine / run('hanay', true).mine).toBeCloseTo(0.9, 9);
    expect(run('sibat', false).theirs).toBe(run('sibat', true).theirs);
    expect(kingdomView(G, at(30)).stages[32]!.fog).toEqual({ rounds: [1, 2, 3], hit: 0.5 });
    expect(fogText({ rounds: [1, 2, 3], hit: 0.5 }, G.battle.fogSight.hanay!)).toContain('first 3 rounds. Your army then hits 50% less hard. In a line (Hanay) your soldiers hold on to each other, and it is only 10%');
  });
  it('is added to older saves, not yet won, with the two new women', () => {
    const d = at(30);
    const { marilag: _m, luningning: _l, ...women } = d.consorts;
    const back = parseSaveDocument(upgrade({ ...d, consorts: women, choices: { ...d.choices, gong: 1 } }, 41), G);
    expect(back).toEqual({ ...d, choices: { ...d.choices, gong: 1 } });
    expect([back.stageStars.length, back.challenge.hard.length, back.challenge.beaten.length]).toEqual([35, 35, 7]);
  });
  it('asks its two choices once, after Stages 33 and 35', () => {
    expect(decide(G, at(32), 'path', 1)).toMatchObject({ code: 'CHOICE_LOCKED' });
    expect(decide(G, at(34), 'wood', 1)).toMatchObject({ code: 'CHOICE_LOCKED' });
    const s = must(decide(G, at(33), 'path', 0)).state;
    expect(s.court.habag).toBe(at(33).court.habag + 5);
    expect(decide(G, s, 'path', 1).ok).toBe(false);
    const end = must(decide(G, at(35), 'wood', 1)).state;
    expect(end.ties.amihan.ugnayan).toBe(at(35).ties.amihan.ugnayan + 10);
    expect(parseSaveDocument(JSON.parse(JSON.stringify(end)), G).choices.wood).toBe(1);
  });
});
