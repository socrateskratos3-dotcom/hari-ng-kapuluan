import { NEW_COURT } from '../../core/index';
import type { Migration } from './migrate';

/** v3 adds the court. Petitions begin at the next settlement if the kingdom level already allows them. */
export const migrateV2ToV3: Migration = (raw) => ({ ...(raw as object), schemaVersion: 3, court: NEW_COURT });
