import type { GameRules } from '../../content/game/types';
import { newMissions } from '../../core/index';
import type { Migration } from './migrate';

/** v15 adds hero stars, daily missions and the items their chests give. Today's missions are drawn when the game opens. */
export const migrateV14ToV15 = (rules: GameRules): Migration => (raw) => {
  const d = raw as { battleSeed?: unknown; inventory?: object; heroStars?: object; missions?: unknown };
  return {
    ...(raw as object), schemaVersion: 15, inventory: { aralMedium: 0, aralLarge: 0, husay: 0, perlas: 0, ...d.inventory },
    heroStars: { ...Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, 1])), ...d.heroStars },
    missions: d.missions ?? newMissions(typeof d.battleSeed === 'number' ? d.battleSeed : 0),
  };
};
