// Data definitions only (no logic). Words are in ui/tradition-text.ts.
import type { ResourceId } from '../economy/types';
import type { FactionId } from './diplomacy';

export interface TraditionRules {
  /** What each tradition raises. */
  readonly raises: Readonly<Record<FactionId, ResourceId>>;
  readonly bonus: number;
  /** Ugnayan with that people, once. */
  readonly ugnayan: number;
}
/** SYS §3: chosen once, small on purpose. PROVISIONAL - NOT CANON: kingdoms that began before this choice existed may still make it. */
export const TRADITION_RULES: TraditionRules = {
  raises: { ilaya: 'ginto', dagatPulo: 'kahoy', hagdanan: 'palay', kasultanan: 'bakal', amihan: 'dangal' }, bonus: 0.08, ugnayan: 10,
};
