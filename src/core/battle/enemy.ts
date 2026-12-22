import type { BattleRules, TroopCounts } from '../../content/battle/types';
import type { SideSetup } from './types';
import { allocateByMix } from './casualties';

/** SYS §18: N(s) = round(150 × 1.10^(s−1)); Stage 1 tutorial ×0.5. */
export function enemyTroopTotal(rules: BattleRules, stage: number): number {
  const e = rules.enemy;
  const n = e.baseTroops * Math.pow(e.troopGrowth, stage - 1);
  return Math.round(stage === 1 ? n * e.tutorialStage1Factor : n);
}
/** SYS §18: S(s) = 1 + 0.05 × (s − 1). */
export function enemyStrength(rules: BattleRules, stage: number): number {
  return 1 + rules.enemy.strengthStep * (stage - 1);
}
/** SYS §18: EnemyCmdAttr(s) = 12 + 2.5 × (s − 1), for all five attributes. */
export function enemyCommanderAttribute(rules: BattleRules, stage: number): number {
  return rules.enemy.attributeBase + rules.enemy.attributeStep * (stage - 1);
}

export function buildStageEnemy(rules: BattleRules, stage: number, formation: SideSetup['formation'] = 'hanay'): SideSetup {
  const def = rules.stages.find((s) => s.stage === stage);
  if (!def) throw new Error(`Stage ${stage} does not exist`);
  const a = enemyCommanderAttribute(rules, stage) * (def.boss ? rules.enemy.bossAttributes : 1);
  const troops: TroopCounts = allocateByMix(def.enemyTroops, def.mix);
  return {
    troops,
    commander: { lakas: a, tatag: a, liksi: a, talino: a, pamumuno: a },
    lieutenants: [],
    formation, // PROVISIONAL: enemy formation is unspecified; Hanay (no modifier)
    strength: def.strength,
    starving: false,
    passives: [],
    ...(def.boss ? { hpBonus: rules.enemy.bossHpBonus, active: { id: def.boss.skill, level: def.boss.level, rarityScale: def.boss.rarityScale } } : {}),
  };
}
