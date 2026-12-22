import type { Migration } from './migrate';

/** v12 adds Stage 5, not yet won. The oldest saves already got it from the v2 step. */
export const migrateV11ToV12: Migration = (raw) => {
  const stars: unknown = (raw as { stageStars?: unknown }).stageStars;
  return { ...(raw as object), schemaVersion: 12, stageStars: Array.isArray(stars) && stars.length === 4 ? [...(stars as unknown[]), 0] : stars };
};
