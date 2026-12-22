import { NEW_CONSORTS } from '../../core/index';
import type { Migration } from './migrate';

/** v5 adds saved relationships. Earlier talks were never saved, so they begin again. */
export const migrateV4ToV5: Migration = (raw) => ({ ...(raw as object), schemaVersion: 5, consorts: NEW_CONSORTS });
