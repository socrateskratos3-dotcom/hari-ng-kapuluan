import { countBond } from './week';
import type { ChoiceId } from '../../content/game/story';
import type { GameRules } from '../../content/game/types';
import { optionRefusal, type Verdict } from './court';
import { factionIds, type Ties } from './diplomacy';
import { earn, type GameState, type Outcome } from './state';

/** The option chosen; null = not decided. */
export type Choices = Readonly<Record<ChoiceId, number | null>>;
export const NO_CHOICES: Choices = { rations: null, aid: null, rafts: null, shore: null, forge: null, gong: null, path: null, wood: null };

export const choiceOpen = (rules: GameRules, s: GameState, id: ChoiceId): boolean =>
  s.choices[id] === null && (s.stageStars[rules.story[id].afterStage - 1] ?? 0) > 0;

/** Made once and never taken back. PROVISIONAL - NOT CANON: Ugnayan from it does not count toward the daily limit. */
export function decide<S extends GameState>(rules: GameRules, s: S, id: ChoiceId, option: number): Outcome<S, { verdict: Verdict }> {
  const o = Object.hasOwn(rules.story, id) ? rules.story[id].options[option] : undefined;
  if (!o || !choiceOpen(rules, s, id)) return { ok: false, code: 'CHOICE_LOCKED' };
  const refusal = optionRefusal(s, o);
  if (refusal) return refusal;
  const resources = { ...s.economy.resources };
  for (const [k, v] of Object.entries(o.cost ?? {}) as [keyof typeof resources, number][]) resources[k] -= v;
  const { economy, credited } = earn(rules, { ...s.economy, resources }, o.gain ?? {});
  const axis = rules.court.axisLimit;
  const habag = Math.min(axis, Math.max(-axis, s.court.habag + o.habag));
  const max = rules.diplomacy.limit;
  const ties = !o.ugnayan ? s.ties : Object.fromEntries(factionIds(rules).map((f) => [f, { ...s.ties[f], contactDay: s.sweep.dayIndex, ugnayan: Math.min(max, Math.max(-max, s.ties[f].ugnayan + o.ugnayan!)) }])) as unknown as Ties;
  return {
    ok: true, state: factionIds(rules).reduce((g, f) => countBond(g, f, ties[f].ugnayan - s.ties[f].ugnayan), { ...s, economy, ties, court: { ...s.court, habag }, choices: { ...s.choices, [id]: option } }),
    verdict: { habag: habag - s.court.habag, paid: o.cost ?? {}, gained: credited },
  };
}
