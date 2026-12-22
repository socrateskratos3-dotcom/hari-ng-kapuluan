import { NEW_CONSORTS, NEW_FAMILY, STRANGER, type Bond } from '../../core/index';
import type { Migration } from './migrate';

/** What a scene and a meal are worth in v25. Written here so that later rule changes do not alter old saves. */
const SCENE = 20;
const MEAL = 8;

/** v25 adds bonds (counted from the scenes and meals already shared), family moments, and Mayumi and Sinag. */
export const migrateV24ToV25: Migration = (raw) => {
  const d = raw as { consorts: Record<string, Pick<Bond, 'scenes' | 'meals'>>; family?: unknown };
  const consorts = Object.fromEntries(Object.keys(NEW_CONSORTS).map((id) => {
    const b = d.consorts[id];
    return [id, b ? { ...STRANGER, bond: b.scenes * SCENE + b.meals * MEAL, ...b } : STRANGER];
  }));
  return { ...d, schemaVersion: 25, consorts, family: d.family ?? NEW_FAMILY };
};
