import type { GameRules } from '../../content/game/types';
import type { SaveDocument } from '../../application/save-document';
import { buildXp, firstWinXp } from '../../core/game/ruler';
import type { Migration } from './migrate';

/**
 * v40 adds the Ruler Level and room for a second builder. An older kingdom gets the XP for what its save still shows: the levels
 * of its buildings, the stages it won and its summons. Missions, repeat wins and voyages were not written down.
 */
export const migrateV39ToV40 = (rules: GameRules): Migration => (raw) => {
  const s = raw as SaveDocument;
  const start: Record<string, number> = { ...rules.economy.start.buildings };
  const built = Object.entries({ ...s.economy.buildings, ...s.facilities }).reduce((sum, [id, level]) => {
    for (let l = (start[id] ?? 0) + 1; l <= level; l++) sum += buildXp(rules, l);
    return sum;
  }, 0);
  const won = s.stageStars.reduce((sum, stars, i) => sum + (stars > 0 ? firstWinXp(rules, i + 1) : 0), 0);
  return { ...s, schemaVersion: 40, builder2: null, ruler: { xp: built + won + s.summon.total * rules.ruler.xp.summon, gifts: 1 } };
};
