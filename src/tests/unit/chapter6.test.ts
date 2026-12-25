import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { bossStages, decide, fightStage, type SideSetup } from '../../core/index';
import { resolveBattle } from '../../core/battle/simulate';
import type { FormationId } from '../../content/battle/types';
import { BOSS, CHAPTER, STORY, WEATHER, fireText } from '../../ui/text';
import { G, T0, army, fresh, levels, rich, upgrade, withTroops, won } from '../fixtures/game';

const at = (n: number, kl = 10): SaveDocument => ({ ...withTroops(levels(rich(fresh()), { bahayHari: kl, tahanan: kl, kamalig: kl }, kl), army(300, 300)), stageStars: won(...Array<number>(n).fill(2)) });
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const a = { lakas: 40, tatag: 40, liksi: 40, talino: 40, pamumuno: 40 };
const side = (formation: FormationId): SideSetup => ({ troops: army(500, 500, 100), commander: a, lieutenants: [], formation, strength: 1, starving: false, passives: [] });
const fires = (stage: number, formation: FormationId) => resolveBattle(G.battle, { stage, player: side(formation), enemy: side('hanay') }, 3).events.flatMap((e) => (e.type === 'fire' ? [e] : []));

describe('Chapter 6', () => {
  const stages = G.battle.stages.filter((d) => d.chapter === 6);
  it('grows like Chapter 5, and opens at Kingdom Level 10 after Stage 25', () => {
    const last = G.battle.stages[19]!;
    expect(stages.map((d) => d.stage)).toEqual([26, 27, 28, 29, 30]);
    for (const d of stages) {
      expect(d.enemyTroops).toBe(Math.round(last.enemyTroops * 1.04 ** (d.stage - 20)));
      expect(d.strength).toBeCloseTo(last.strength + 0.02 * (d.stage - 20), 9);
      expect(Object.values(d.mix).reduce((x, y) => x + y)).toBe(100);
      expect(STORY[d.stage]).toBeDefined(); expect(WEATHER[d.stage]).toBeTruthy();
    }
    const order = { stage: 26, troops: army(100, 100), formation: 'hanay' as const };
    expect(fightStage(G, at(25, 9), order, T0)).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL', amount: 10 });
    expect(fightStage(G, at(24), order, T0)).toMatchObject({ code: 'STAGE_LOCKED' });
    expect(fightStage(G, at(25), order, T0).ok).toBe(true);
    expect(bossStages(G)).toEqual([5, 10, 15, 20, 25, 30, 35]);
    expect(BOSS[30]).toBeDefined(); expect(CHAPTER).toHaveLength(7);
  });
  it('throws burning stones at both armies, and a shield wall catches half', () => {
    const open = fires(28, 'hanay');
    expect(open.map((e) => e.round)).toEqual([3, 6, 9].slice(0, open.length));
    expect(open.length).toBeGreaterThan(0);
    for (const e of [...open, ...fires(28, 'pader')]) for (const s of ['player', 'enemy'] as const) for (const t of ['bantay', 'talim', 'mamamana', 'sagwan'] as const) {
      const share = s === 'player' && !open.includes(e) ? 0.025 : 0.05;
      expect(e.losses[s][t]).toBe(Math.floor((e[s].troops[t] + e.losses[s][t]) * share));
    }
    expect(fires(27, 'hanay')).toEqual([]);
    expect(G.battle.stages.filter((d) => d.fire).map((d) => d.stage)).toEqual([28, 29, 30]);
    expect(kingdomView(G, at(25)).stages[29]!.fire).toEqual({ rounds: [2, 4, 6, 8, 10], loss: 0.18 });
    expect(fireText({ rounds: [3, 6, 9], loss: 0.05 })).toContain('rounds 3, 6 and 9. Each time, both armies lose 5%');
  });
  it('counts everyone who fell in the fire', () => {
    const r = must(fightStage(G, at(29), { stage: 30, troops: army(300, 300), formation: 'pader' }, T0)).report.result;
    const lost = r.events.reduce((n, e) => n + (e.type === 'fire' ? e.losses.player.talim : e.type === 'attack' && e.side === 'enemy' ? e.losses.talim : 0), 0);
    expect(r.player.lost.talim).toBe(lost);
    expect(r.player.wounded.talim + r.player.dead.talim).toBe(lost);
  });
  it('is added to older saves, not yet won', () => {
    const d = at(25);
    const back = parseSaveDocument(upgrade({ ...d, choices: { ...d.choices, shore: 1 }, challenge: { ...d.challenge, power: [2, 0, 0, 1, 3, 0], beaten: [true, false, false, true, true, false] } }, 37), G);
    expect(back.stageStars).toEqual(d.stageStars);
    expect(back.choices).toEqual({ ...d.choices, shore: 1, forge: null, gong: null });
    expect(back.challenge).toMatchObject({ power: [2, 0, 0, 1, 3, 0, 0], beaten: [true, false, false, true, true, false, false] });
    expect(back.challenge.hard).toHaveLength(35);
  });
  it('asks its two choices once, after Stages 28 and 30', () => {
    expect(decide(G, at(27), 'forge', 1)).toMatchObject({ code: 'CHOICE_LOCKED' });
    expect(decide(G, at(29), 'gong', 1)).toMatchObject({ code: 'CHOICE_LOCKED' });
    expect(must(decide(G, at(28), 'forge', 0)).state.court.habag).toBe(at(28).court.habag + 5);
    const end = must(decide(G, at(30), 'gong', 1)).state;
    expect(end.ties.ilaya.ugnayan).toBe(at(30).ties.ilaya.ugnayan + 10);
    expect(parseSaveDocument(JSON.parse(JSON.stringify(end)), G).choices.gong).toBe(1);
  });
});
