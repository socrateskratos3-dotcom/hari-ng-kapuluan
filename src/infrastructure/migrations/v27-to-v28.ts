import type { Migration } from './migrate';

/** v28 adds what heirs do: respect, journeys, border battles and the successor. */
export const migrateV27ToV28: Migration = (raw) => {
  const d = raw as { heirs?: readonly object[] };
  return { ...d, schemaVersion: 28, successor: null, border: 0, heirs: (d.heirs ?? []).map((h) => ({ renown: 0, journeys: 0, journey: null, lastBattleUtcMs: null, ...h })) };
};
