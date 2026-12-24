import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { GAME_RULES } from '../../content/game/rules';
import type { GameBuildingId } from '../../content/game/types';
import { SAVE_SCHEMA_VERSION } from '../../application/save-document';
import { buildingLevel, rulerXpAt } from '../../core/index';
import { fresh } from '../fixtures/game';

it('the server checks kingdoms by the same rules as the game', () => {
  const sql = readFileSync(new URL('../../../supabase/ranking.sql', import.meta.url), 'utf8');
  const text = /rules constant jsonb := '([^']+)'/.exec(sql)?.[1] ?? '';
  const ids = Object.keys(GAME_RULES.buildings) as GameBuildingId[];
  const { tower } = GAME_RULES.challenges;
  const builders = Object.values(GAME_RULES.heroes.roster).reduce((n, h) => n + (h.signature?.kind === 'build' ? h.signature.value : 0), 0);
  const { max, each } = GAME_RULES.samahan.help;
  expect(1 - builders - max * each, 'the most that heroes and helpers can save').toBeGreaterThanOrEqual(0.65 - 1e-9);
  expect(JSON.parse(text)).toEqual({
    fastest: 0.65,
    second: [rulerXpAt(GAME_RULES, GAME_RULES.ruler.secondBuilder), 0.5],
    tower: [tower.afterStage, tower.top, 20, 10],
    maxLevel: GAME_RULES.maxBuildingLevel, others: GAME_RULES.hariUpgradeOtherBuildings, growth: GAME_RULES.timeGrowth, firstFactor: GAME_RULES.buildTimeFactorL1,
    // Kingdom Level that opens it, minutes for level 2, level at the start
    buildings: Object.fromEntries(ids.map((id) => [id, [GAME_RULES.buildings[id].unlockKL, GAME_RULES.buildings[id].t0Minutes, buildingLevel(fresh(), id)]])),
    stageLevels: GAME_RULES.battle.stages.map((s) => s.kingdomLevel),
  });
});

it('the built Arena function knows the current kind of save', () => {
  const built = readFileSync(new URL('../../../supabase/functions/arena/index.ts', import.meta.url), 'utf8');
  expect(built, 'run npm run build:arena').toContain(`currentSchemaVersion: ${SAVE_SCHEMA_VERSION},`);
});
