import type { Migration } from './migrate';

const KINDS = ['bantay', 'talim', 'mamamana', 'sagwan'] as const;
/** The troops each hero of version 28 suits best; heroes who are not listed suit Talim. */
const SUITS: Readonly<Record<string, (typeof KINDS)[number]>> = {
  marikit: 'mamamana', lakandula: 'mamamana', kudarat: 'mamamana', salihah: 'mamamana', humabon: 'mamamana', lagud: 'bantay', bernardo: 'bantay',
  habagat: 'sagwan', alon: 'sagwan', agum: 'sagwan', humadapnon: 'sagwan',
};

/** v29: the two lieutenants each lead one kind of troops. Sagwan troops may not exist yet, so nobody is sent to them unless the army has some. */
export const migrateV28ToV29: Migration = (raw) => {
  const { lieutenants, ...d } = raw as { lieutenants?: readonly string[]; army?: { available?: Record<string, number> } };
  const squads: Record<(typeof KINDS)[number], string | null> = { bantay: null, talim: null, mamamana: null, sagwan: null };
  for (const id of lieutenants ?? []) {
    const kinds = KINDS.filter((t) => squads[t] === null && (t !== 'sagwan' || (d.army?.available?.sagwan ?? 0) > 0));
    const best = kinds.find((t) => t === (SUITS[id] ?? 'talim')) ?? kinds[0];
    if (best) squads[best] = id;
  }
  return { ...d, schemaVersion: 29, squads };
};
