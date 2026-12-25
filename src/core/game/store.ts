import type { PackId } from '../../content/game/store';
import type { GameRules } from '../../content/game/types';
import { looksOf, showLook } from './looks';
import type { GameState, Outcome, Refusal } from './state';

export interface Order { /** From the payment service; the same payment is never delivered twice. */ readonly id: string; readonly pack: PackId; readonly php: number; readonly atUtcMs: number }
/** What was paid for with real money, and the spending limit the player chose. */
export interface StoreState { readonly orders: readonly Order[]; readonly limit: number }
const DAY_MS = 86_400_000;
export const storeOf = (rules: GameRules, s: GameState): StoreState => s.store ?? { orders: [], limit: rules.store.firstLimit };
export const packIds = (rules: GameRules): readonly PackId[] => Object.keys(rules.store.packs) as PackId[];

/** Pesos spent within the days that the limit covers. */
export const storeSpent = (rules: GameRules, s: GameState, now: number): number =>
  storeOf(rules, s).orders.reduce((sum, o) => sum + (o.atUtcMs > now - rules.store.limitDays * DAY_MS ? o.php : 0), 0);

/** Why this pack cannot be paid for now; null when it can. Ask this before any money moves. */
export function packRefusal(rules: GameRules, s: GameState, id: PackId, now: number): Refusal | null {
  if (!Object.hasOwn(rules.store.packs, id)) return { ok: false, code: 'NOT_READY' };
  const p = rules.store.packs[id];
  const { orders, limit } = storeOf(rules, s);
  if (p.once && orders.some((o) => o.pack === id)) return { ok: false, code: 'SOLD_OUT' };
  const left = limit - storeSpent(rules, s, now);
  return p.php > left ? { ok: false, code: 'OVER_LIMIT', amount: Math.max(0, left) } : null;
}

/** Gives what a finished payment paid for. It never refuses for the limit, because the money has already moved. */
export function deliverPack<S extends GameState>(rules: GameRules, s: S, id: PackId, order: string, now: number): Outcome<S> {
  if (!Object.hasOwn(rules.store.packs, id) || order === '') return { ok: false, code: 'NOT_READY' };
  const store = storeOf(rules, s);
  if (store.orders.some((o) => o.id === order)) return { ok: true, state: s };
  const p = rules.store.packs[id];
  const l = looksOf(s);
  const fresh = p.looks.filter((x) => !l.owned.includes(x));
  let state: S = {
    ...s, inventory: { ...s.inventory, perlas: s.inventory.perlas + p.perlas },
    store: { ...store, orders: [...store.orders, { id: order, pack: id, php: p.php, atUtcMs: now }] },
    ...(fresh.length > 0 ? { looks: { ...l, owned: [...l.owned, ...fresh] } } : {}),
  };
  for (const x of fresh) { const r = showLook(rules, state, x, true); if (r.ok) state = r.state; }
  return { ok: true, state };
}

export function setStoreLimit<S extends GameState>(rules: GameRules, s: S, limit: number): Outcome<S> {
  if (!rules.store.limits.includes(limit)) return { ok: false, code: 'NOT_READY' };
  return { ok: true, state: { ...s, store: { ...storeOf(rules, s), limit } } };
}

export function isStore(rules: GameRules, x: unknown): x is StoreState {
  const t = x as StoreState | null;
  if (typeof t !== 'object' || t === null || !rules.store.limits.includes(t.limit) || !Array.isArray(t.orders)) return false;
  const whole = (n: unknown): boolean => Number.isSafeInteger(n) && (n as number) >= 0;
  return new Set(t.orders.map((o) => o?.id)).size === t.orders.length && t.orders.every((o) => typeof o === 'object' && o !== null
    && typeof o.id === 'string' && o.id !== '' && o.id.length <= 80 && Object.hasOwn(rules.store.packs, o.pack) && whole(o.php) && whole(o.atUtcMs));
}
