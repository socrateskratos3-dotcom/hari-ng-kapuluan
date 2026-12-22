import type { Migration } from './migrate';

/** v23 adds Chapter 4 (Stages 16-20), not yet won, and the ending. */
export const migrateV22ToV23: Migration = (raw) => {
  const d = raw as { stageStars?: unknown; ending?: unknown };
  const stars = d.stageStars;
  return { ...d, schemaVersion: 23, stageStars: Array.isArray(stars) && stars.length === 15 ? [...(stars as unknown[]), 0, 0, 0, 0, 0] : stars, ending: d.ending ?? null };
};
