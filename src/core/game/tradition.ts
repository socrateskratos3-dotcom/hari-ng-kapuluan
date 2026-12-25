import type { FactionId } from '../../content/game/diplomacy';
import type { GameRules } from '../../content/game/types';
import type { GameState, Outcome } from './state';

/** SYS §3: one choice, for ever. The people whose way it is thinks a little better of the ruler. */
export function chooseTradition<S extends GameState>(rules: GameRules, s: S, id: FactionId): Outcome<S> {
  if (s.tradition !== undefined || !Object.hasOwn(rules.tradition.raises, id)) return { ok: false, code: 'NOT_READY' };
  const t = s.ties[id];
  return { ok: true, state: { ...s, tradition: id, ties: { ...s.ties, [id]: { ...t, ugnayan: Math.min(rules.diplomacy.limit, t.ugnayan + rules.tradition.ugnayan) } } } };
}
