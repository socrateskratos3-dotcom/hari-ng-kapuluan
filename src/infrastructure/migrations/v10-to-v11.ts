import { NEW_CONSORTS } from '../../core/index';
import type { Migration } from './migrate';

/** v11 adds Ligaya. Relationships already begun are kept. */
export const migrateV10ToV11: Migration = (raw) =>
  ({ ...(raw as object), schemaVersion: 11, consorts: { ...NEW_CONSORTS, ...(raw as { consorts?: object }).consorts } });
