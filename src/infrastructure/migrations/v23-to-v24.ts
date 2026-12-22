import { NEW_LOGIN, NEW_WEEK } from '../../core/index';
import type { Migration } from './migrate';

/** v24 adds the weekly missions and the login calendar, both at their start. */
export const migrateV23ToV24: Migration = (raw) => {
  const d = raw as { week?: unknown; login?: unknown };
  return { ...d, schemaVersion: 24, week: d.week ?? NEW_WEEK, login: d.login ?? NEW_LOGIN };
};
