import type { GameRules } from '../../content/game/types';
import { NO_CHOICES, bossStages } from '../../core/index';
import type { Migration } from './migrate';

/** v37 adds Chapter 5 (Stages 21-25) with its boss and its two choices, all still to come. */
export const migrateV36ToV37 = (rules: GameRules): Migration => (raw) => {
  const d = raw as { stageStars?: unknown; choices?: object; challenge?: { hard?: unknown; power?: unknown; beaten?: unknown } };
  const pad = (v: unknown, length: number, none: unknown): unknown => (Array.isArray(v) ? Array.from({ length: Math.max(length, v.length) }, (_, i) => (i < v.length ? (v as unknown[])[i] : none)) : v);
  const stages = rules.battle.stages.length;
  const bosses = bossStages(rules).length;
  const c = d.challenge;
  return {
    ...d, schemaVersion: 37, stageStars: pad(d.stageStars, stages, 0), choices: { ...NO_CHOICES, ...d.choices },
    challenge: c && { ...c, hard: pad(c.hard, stages, 0), power: pad(c.power, bosses, 0), beaten: pad(c.beaten, bosses, false) },
  };
};
