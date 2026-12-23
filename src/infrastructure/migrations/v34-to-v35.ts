import { NEW_CONSORTS, STRANGER } from '../../core/index';
import type { Migration } from './migrate';

/** v35 adds Himig and Sidlak, whom the king meets in town, and rooms, titles and a hero to stand behind for every woman at court. */
export const migrateV34ToV35: Migration = (raw) => {
  const d = raw as { consorts: Record<string, object> };
  return { ...d, schemaVersion: 35, consorts: Object.fromEntries(Object.keys(NEW_CONSORTS).map((id) => [id, { ...STRANGER, ...d.consorts[id] }])) };
};
