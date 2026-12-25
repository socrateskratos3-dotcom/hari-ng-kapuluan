import type { GameRules } from '../../content/game/types';
import { NEW_CONSORTS, STRANGER } from '../../core/index';
import type { Migration } from './migrate';
import { addStages } from './more-stages';

/** v42 adds Chapter 7 (Stages 31-35) with its boss and its two choices, and Marilag and Luningning, whom the king meets in town. */
export const migrateV41ToV42 = (rules: GameRules): Migration => (raw) => {
  const d = addStages(rules, 42)(raw) as { consorts: Record<string, object> };
  return { ...d, consorts: Object.fromEntries(Object.keys(NEW_CONSORTS).map((id) => [id, { ...STRANGER, ...d.consorts[id] }])) };
};
