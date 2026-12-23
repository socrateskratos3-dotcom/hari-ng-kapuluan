import type { GameRules } from '../../content/game/types';
import { noWeapons } from '../../core/game/weapon';
import type { Migration } from './migrate';

/** v32: each hero can have a weapon of their own, forged with star iron. */
export const migrateV31ToV32 = (rules: GameRules): Migration => (raw) =>
  ({ ...(raw as object), schemaVersion: 32, inventory: { ...(raw as { inventory: object }).inventory, bituin: 0 }, weapons: noWeapons(rules) });
