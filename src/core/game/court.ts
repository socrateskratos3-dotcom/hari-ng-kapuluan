import type { JudgmentOption, Petition } from '../../content/court/types';
import type { Cost, GameRules } from '../../content/game/types';
import { countHatol } from './festival';
import { countMission } from './missions';
import { earn, kingdomLevel, shortfall, type GameState, type Outcome, type Refusal } from './state';

export function currentPetition(rules: GameRules, s: GameState): Petition | null {
  const deck = rules.court.petitions;
  return s.court.waiting > 0 ? deck[s.court.judged % deck.length] ?? null : null;
}

/** Brings in every petition due by `now` (SYS §20). The timer stops while the hall is full and restarts on a judgment. */
export function arrivePetitions<S extends GameState>(rules: GameRules, s: S, now: number): S {
  const { unlockKL, petitionEveryMs, maxWaiting } = rules.court;
  if (kingdomLevel(s) < unlockKL) return s;
  let { waiting, nextPetitionUtcMs: next } = s.court;
  if (next === null && waiting < maxWaiting) next = now; // just unlocked: the first one comes at once
  while (next !== null && next <= now) {
    waiting++;
    next = waiting < maxWaiting ? next + petitionEveryMs : null;
  }
  return waiting === s.court.waiting && next === s.court.nextPetitionUtcMs
    ? s : { ...s, court: { ...s.court, waiting, nextPetitionUtcMs: next } };
}

export function optionRefusal(s: GameState, o: JudgmentOption): Refusal | null {
  if (o.needs && (o.needs.side === 'habag' ? s.court.habag : -s.court.habag) < o.needs.at) {
    return { ok: false, code: 'NEEDS_REPUTATION', amount: o.needs.at };
  }
  const missing = shortfall(s.economy, o.cost ?? {});
  return missing ? { ok: false, code: 'NOT_ENOUGH_RESOURCES', missing } : null;
}

export interface Verdict { readonly habag: number; readonly paid: Cost; readonly gained: Cost }

/** `petitionId` guards against a judgment meant for a petition that has already been heard. */
export function judge<S extends GameState>(
  rules: GameRules, s: S, petitionId: string, option: number, now: number,
): Outcome<S, { verdict: Verdict }> {
  const p = currentPetition(rules, s);
  const o = p?.id === petitionId ? p.options[option] : undefined;
  if (!o) return { ok: false, code: 'NO_PETITION' };
  const refusal = optionRefusal(s, o);
  if (refusal) return refusal;
  const paid = o.cost ?? {};
  const resources = { ...s.economy.resources };
  for (const [k, v] of Object.entries(paid) as [keyof typeof resources, number][]) resources[k] -= v;
  const { economy, credited } = earn(rules, { ...s.economy, resources }, o.gain ?? {});
  const limit = rules.court.axisLimit;
  const habag = Math.min(limit, Math.max(-limit, s.court.habag + o.habag));
  return {
    ok: true,
    state: {
      ...countHatol(rules, countMission(rules, s, 'hatol', 1)), economy,
      court: {
        habag, judged: s.court.judged + 1, waiting: s.court.waiting - 1,
        nextPetitionUtcMs: s.court.nextPetitionUtcMs ?? now + rules.court.petitionEveryMs,
      },
    },
    verdict: { habag: habag - s.court.habag, paid, gained: credited },
  };
}
