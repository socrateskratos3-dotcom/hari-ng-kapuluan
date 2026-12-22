import type { GameRules } from '../../content/game/types';
import { newSweep } from '../../core/index';
import type { Migration } from './migrate';

/** v9 adds the daily repeat rewards. The game's start did not record a time zone, so the present one is fixed now. */
export const migrateV8ToV9 = (rules: GameRules, utcOffsetMin: number): Migration => (raw) =>
  ({ ...(raw as object), schemaVersion: 9, sweep: newSweep(rules, utcOffsetMin, (raw as { lastSavedUtcMs: number }).lastSavedUtcMs) });
