import { NO_POSTS } from '../../core/index';
import type { Migration } from './migrate';

/** v4 adds court posts; every seat starts empty. */
export const migrateV3ToV4: Migration = (raw) => ({ ...(raw as object), schemaVersion: 4, posts: NO_POSTS });
