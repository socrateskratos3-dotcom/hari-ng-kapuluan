import { NEW_MAIL } from '../../core/game/mail';
import type { Migration } from './migrate';

/** v31: letters. Everything already done sends its letter at once. */
export const migrateV30ToV31: Migration = (raw) => ({ ...(raw as object), schemaVersion: 31, mail: NEW_MAIL });
