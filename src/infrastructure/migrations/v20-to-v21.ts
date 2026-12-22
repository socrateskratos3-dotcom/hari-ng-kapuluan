import { NO_CHOICES } from '../../core/index';
import type { Migration } from './migrate';

/** v21 adds Chapter 3 (Stages 11-15), not yet won, and its two choices. The oldest saves already got the stages from the v2 step. */
export const migrateV20ToV21: Migration = (raw) => {
  const d = raw as { stageStars?: unknown; choices?: object };
  const stars = d.stageStars;
  return { ...d, schemaVersion: 21, stageStars: Array.isArray(stars) && stars.length === 10 ? [...(stars as unknown[]), 0, 0, 0, 0, 0] : stars, choices: d.choices ?? NO_CHOICES };
};
