import type { Migration } from './migrate';

/** v13 adds Chapter 2 (Stages 6-10), not yet won. The oldest saves already got it from the v2 step. */
export const migrateV12ToV13: Migration = (raw) => {
  const stars: unknown = (raw as { stageStars?: unknown }).stageStars;
  return { ...(raw as object), schemaVersion: 13, stageStars: Array.isArray(stars) && stars.length === 5 ? [...(stars as unknown[]), 0, 0, 0, 0, 0] : stars };
};
