import type { Migration } from './migrate';

/**
 * v8 gives heroes XP. Stages won before then paid none and cannot be won for the first time again,
 * so the present leader receives it: 50 + 20 x stage for each (PROVISIONAL - NOT CANON).
 */
export const migrateV7ToV8: Migration = (raw) => {
  const d = raw as { leader?: unknown; stageStars?: unknown };
  const heroXp: Record<string, number> = { bagwis: 0, lapuLapu: 0, marikit: 0, habagat: 0 };
  const stars: unknown[] = Array.isArray(d.stageStars) ? d.stageStars : [];
  if (typeof d.leader === 'string' && Object.hasOwn(heroXp, d.leader)) {
    heroXp[d.leader] = stars.reduce<number>((sum, v, i) => (typeof v === 'number' && v > 0 ? sum + 50 + 20 * (i + 1) : sum), 0);
  }
  return { ...(raw as object), schemaVersion: 8, heroXp };
};
