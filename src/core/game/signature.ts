import type { GameRules } from '../../content/game/types';
import type { HeroId, SignatureKind } from '../../content/heroes/roster';
import { heroJoined } from './posts';
import type { GameState } from './state';

/** What one hero adds by leading or sailing; 0 if their signature is another kind. */
export const signature = (rules: GameRules, id: HeroId, kind: SignatureKind): number => {
  const x = rules.heroes.roster[id].signature;
  return x?.kind === kind ? x.value : 0;
};
/** What all heroes who have joined add together. */
export const courtSignature = (rules: GameRules, s: GameState, kind: SignatureKind): number =>
  (Object.keys(rules.heroes.roster) as HeroId[]).reduce((sum, id) => sum + (heroJoined(rules.heroes, s, id) ? signature(rules, id, kind) : 0), 0);
