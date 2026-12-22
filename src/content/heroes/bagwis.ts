import type { Attributes } from '../battle/types';

/** H01 Bagwis, Release 1 fixed commander (Decision 18C item 2; SYS §9 Karaniwan L1 ★1; Mandirigma). */
export const BAGWIS_ATTRIBUTES: Attributes = { lakas: 12, liksi: 12, tatag: 8, talino: 8, pamumuno: 8 };
/** Sugod at skill level 1: a temporary prototype assumption (18C item 3), Karaniwan skill scale ×1.00. */
export const BAGWIS_ACTIVE = { id: 'sugod', level: 1, rarityScale: 1.0 } as const;
