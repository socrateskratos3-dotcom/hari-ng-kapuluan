import { BATTLE_RULES } from '../../content/battle/rules';
import type { Attributes } from '../../content/battle/types';
import type { ResolverInput, SideSetup } from '../../core/battle';

/** H01 Bagwis at level 1 (SYS §9, §11), written out by hand as test vectors. */
export const BAGWIS_ATTRIBUTES: Attributes = { lakas: 12, liksi: 12, tatag: 8, talino: 8, pamumuno: 8 };
export const BAGWIS_ACTIVE = { id: 'sugod', level: 1, rarityScale: 1.0 } as const;

export const RULES = BATTLE_RULES;
export function player(over: Partial<SideSetup> = {}): SideSetup {
  return {
    troops: { bantay: 150, talim: 150, mamamana: 100, sagwan: 0 },
    commander: BAGWIS_ATTRIBUTES, lieutenants: [], formation: 'hanay', strength: 1, starving: false,
    active: BAGWIS_ACTIVE, passives: [], ...over,
  };
}
export const noSkill = { active: undefined } as Partial<SideSetup>;
export function input(enemy: SideSetup, p: SideSetup = player(), stage = 1): ResolverInput { return { stage, player: p, enemy }; }
