import type { GameRules } from '../../content/game/types';
import { createInitialGameState, type EconomyState } from '../../core/index';
import type { Migration } from './migrate';

/** v1 held only time + economy. It had no way to obtain troops, so the troop total restarts at the (empty) army. */
export const migrateV1ToV2 = (rules: GameRules): Migration => (raw) => {
  const v1 = raw as { economy: EconomyState; lastSavedUtcMs: number };
  return { ...v1, schemaVersion: 2, ...createInitialGameState(rules, { ...v1.economy, troops: 0 }, v1.lastSavedUtcMs) };
};
