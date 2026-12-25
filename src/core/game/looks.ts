import type { LookId } from '../../content/game/shop';
import type { GameRules } from '../../content/game/types';
import type { GameState, Outcome } from './state';

/** What was bought with Perlas, and what is shown now: one frame, one banner, one ship flag and any number of decorations. */
export interface LooksState { readonly owned: readonly LookId[]; readonly on: readonly LookId[] }
const NONE: LooksState = { owned: [], on: [] };
export const looksOf = (s: GameState): LooksState => s.looks ?? NONE;
export const lookIds = (rules: GameRules): readonly LookId[] => Object.keys(rules.shop.all) as LookId[];

/** Without the shown banner, so that another one can hang in its place. */
export const withoutBanner = <S extends GameState>(rules: GameRules, s: S): S =>
  (s.looks ? { ...s, looks: { ...s.looks, on: s.looks.on.filter((x) => rules.shop.all[x].kind !== 'banner') } } : s);

/** Shows a look, or puts it away. It never changes strength. */
export function showLook<S extends GameState>(rules: GameRules, s: S, id: LookId, on: boolean): Outcome<S> {
  const l = looksOf(s);
  if (!l.owned.includes(id)) return { ok: false, code: 'NOT_READY' };
  const { kind } = rules.shop.all[id];
  const rest = l.on.filter((x) => x !== id && !(on && kind !== 'decor' && rules.shop.all[x].kind === kind));
  // The harvest banner hangs in the same place.
  const banner = on && kind === 'banner' ? { ...s.banner, hung: false } : s.banner;
  return { ok: true, state: { ...s, banner, looks: { ...l, on: on ? [...rest, id] : rest } } };
}
/** Pays once and shows it at once. */
export function buyLook<S extends GameState>(rules: GameRules, s: S, id: LookId): Outcome<S> {
  if (!Object.hasOwn(rules.shop.all, id)) return { ok: false, code: 'NOT_READY' };
  const l = looksOf(s);
  if (l.owned.includes(id)) return { ok: false, code: 'SOLD_OUT' };
  const { price } = rules.shop.all[id];
  if (price === null) return { ok: false, code: 'NOT_READY' };
  if (s.inventory.perlas < price) return { ok: false, code: 'NOT_ENOUGH_PERLAS', amount: price - s.inventory.perlas };
  return showLook(rules, { ...s, inventory: { ...s.inventory, perlas: s.inventory.perlas - price }, looks: { ...l, owned: [...l.owned, id] } }, id, true);
}

export function isLooks(rules: GameRules, s: GameState, x: unknown): x is LooksState {
  const l = x as LooksState | null;
  const list = (v: unknown): v is LookId[] => Array.isArray(v) && new Set(v).size === v.length && v.every((id) => typeof id === 'string' && Object.hasOwn(rules.shop.all, id));
  if (typeof l !== 'object' || l === null || !list(l.owned) || !list(l.on) || !l.on.every((id) => l.owned.includes(id))) return false;
  const shown = (kind: string): number => l.on.filter((id) => rules.shop.all[id].kind === kind).length;
  return shown('frame') <= 1 && shown('flag') <= 1 && shown('banner') + (s.banner.hung ? 1 : 0) <= 1;
}
