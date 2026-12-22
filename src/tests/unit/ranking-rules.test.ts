import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { GAME_RULES } from '../../content/game/rules';
import type { GameBuildingId } from '../../content/game/types';
import { buildingLevel } from '../../core/index';
import { fresh } from '../fixtures/game';

it('the server checks kingdoms by the same rules as the game', () => {
  const sql = readFileSync(new URL('../../../supabase/ranking.sql', import.meta.url), 'utf8');
  const text = /rules constant jsonb := '([^']+)'/.exec(sql)?.[1] ?? '';
  const ids = Object.keys(GAME_RULES.buildings) as GameBuildingId[];
  expect(JSON.parse(text)).toEqual({
    maxLevel: GAME_RULES.maxBuildingLevel, others: GAME_RULES.hariUpgradeOtherBuildings, growth: GAME_RULES.timeGrowth, firstFactor: GAME_RULES.buildTimeFactorL1,
    // Kingdom Level that opens it, minutes for level 2, level at the start
    buildings: Object.fromEntries(ids.map((id) => [id, [GAME_RULES.buildings[id].unlockKL, GAME_RULES.buildings[id].t0Minutes, buildingLevel(fresh(), id)]])),
    stageLevels: GAME_RULES.battle.stages.map((s) => s.kingdomLevel),
  });
});
