import { NEW_FESTIVAL, NO_BANNER, newChallenge } from '../../core/index';
import type { GameRules } from '../../content/game/types';
import type { Migration } from './migrate';

/** v26 adds hard mode, the watchtower, the weekly rematches and the harvest festival. */
export const migrateV25ToV26 = (rules: GameRules): Migration => (raw) => {
  const d = raw as { challenge?: unknown; festival?: unknown; banner?: unknown };
  return { ...d, schemaVersion: 26, challenge: d.challenge ?? newChallenge(rules), festival: d.festival ?? NEW_FESTIVAL, banner: d.banner ?? NO_BANNER };
};
