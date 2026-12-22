import type { CourtRules, Petition } from './types';

/**
 * `famine` follows the SYS §20 example (without Ugnayan, which needs Diplomacy). Every other amount, the +/-20
 * thresholds and the fixed order are PROVISIONAL - NOT CANON. Each petition has at least one free, open option.
 */
export const PETITIONS = [
  { id: 'famine', options: [{ habag: 5, cost: { palay: 150 } }, { habag: -5, gain: { palay: 150 } }, { habag: 0, cost: { palay: 50 } }] },
  { id: 'boat', options: [{ habag: 5, cost: { kahoy: 80 } }, { habag: -5, gain: { ginto: 40 } }, { habag: 0, gain: { dangal: 3 } }] },
  { id: 'field', options: [{ habag: 5, cost: { ginto: 60 } }, { habag: -3, gain: { dangal: 3 } }, { habag: 2, gain: { dangal: 1 } }] },
  { id: 'granary', options: [{ habag: 5, cost: { palay: 60 } }, { habag: -5, gain: { palay: 60 } }, { habag: 0, gain: { dangal: 2 } }] },
  { id: 'weights', options: [{ habag: 4, gain: { dangal: 1 } }, { habag: -3, gain: { ginto: 60 } }, { habag: -6, gain: { dangal: 4 } }] },
  { id: 'toll', options: [{ habag: 5, cost: { ginto: 60 } }, { habag: -5, gain: { ginto: 60 } }, { habag: 0, cost: { ginto: 20 } }] },
  { id: 'watch', options: [{ habag: 4, cost: { palay: 50 } }, { habag: -5, gain: { dangal: 3 } }, { habag: 0 }] },
  { id: 'grove', options: [{ habag: 4, gain: { dangal: 2 } }, { habag: -4, gain: { kahoy: 120 } }, { habag: 0, gain: { kahoy: 40 } }] },
  { id: 'smith', options: [{ habag: 4, cost: { bakal: 20 } }, { habag: -3, cost: { bakal: 10 }, gain: { ginto: 40 } }, { habag: 0 }] },
  { id: 'raider', options: [{ habag: 5, cost: { palay: 40 } }, { habag: -4, gain: { kahoy: 80 } }, { habag: 3, gain: { dangal: 8 }, needs: { side: 'habag', at: 20 } }] },
  { id: 'feast', options: [{ habag: 5, cost: { palay: 100 }, gain: { dangal: 6 } }, { habag: -5 }, { habag: 0, cost: { palay: 40 }, gain: { dangal: 2 } }] },
  { id: 'chief', options: [{ habag: 4, cost: { ginto: 50 }, gain: { dangal: 5 } }, { habag: -6, gain: { ginto: 80 } }, { habag: -3, gain: { ginto: 80, dangal: 4 }, needs: { side: 'higpit', at: 20 } }] },
] as const satisfies readonly Petition[];
export type PetitionId = (typeof PETITIONS)[number]['id'];

export const COURT_RULES: CourtRules = {
  unlockKL: 2, // SYS §2
  petitionEveryMs: 8 * 3_600_000, // SYS §20
  maxWaiting: 3, // SYS §20
  axisLimit: 100, // SYS §20
  petitions: PETITIONS,
};
