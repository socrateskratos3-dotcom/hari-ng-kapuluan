import { BATTLE_RULES } from '../../content/battle/rules';
import { BAGWIS_ACTIVE, BAGWIS_ATTRIBUTES } from '../../content/heroes/bagwis';
import type { ResolverInput, SideSetup } from '../../core/battle';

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
