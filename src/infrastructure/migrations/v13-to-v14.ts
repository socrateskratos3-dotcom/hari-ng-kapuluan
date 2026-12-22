import { newSummon } from '../../core/index';
import type { Migration } from './migrate';

/** v14 adds summoning and six heroes, none of them called yet. The oldest saves already got summoning from the v2 step. */
export const migrateV13ToV14: Migration = (raw) => {
  const d = raw as { battleSeed?: unknown; heroXp?: object; summon?: unknown };
  return {
    ...(raw as object), schemaVersion: 14, summon: d.summon ?? newSummon(typeof d.battleSeed === 'number' ? d.battleSeed : 0),
    heroXp: { alon: 0, lagud: 0, sulayman: 0, lakandula: 0, gabriela: 0, kudarat: 0, ...d.heroXp },
  };
};
