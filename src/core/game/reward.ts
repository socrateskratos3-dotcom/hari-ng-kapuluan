import type { ResourceId } from '../../content/economy/types';
import type { ChestReward, ItemId } from '../../content/game/missions';
import type { Cost, GameRules } from '../../content/game/types';
import { earn, type GameState } from './state';

export interface Granted { readonly resources: Cost; readonly items: Readonly<Partial<Record<ItemId, number>>> }
const plus = <K extends string>(a: Partial<Record<K, number>>, b: Partial<Record<K, number>>): Partial<Record<K, number>> => {
  const out = { ...a };
  for (const k of Object.keys(b) as K[]) out[k] = (out[k] ?? 0) + (b[k] ?? 0);
  return out;
};
export const addGranted = (a: Granted | null, b: Granted): Granted =>
  (a ? { resources: plus<ResourceId>(a.resources, b.resources), items: plus<ItemId>(a.items, b.items) } : b);

/** Adds a reward. What the storage, or the token limit, cannot hold is lost. */
export function grant<S extends GameState>(rules: GameRules, s: S, reward: ChestReward): { readonly state: S; readonly granted: Granted } {
  const { economy, credited } = earn(rules, s.economy, reward.resources);
  const items = { ...reward.items };
  if (items.panawagan) items.panawagan = Math.min(items.panawagan, rules.rewards.panawaganCap - s.inventory.panawagan);
  const inventory = { ...s.inventory, ...Object.fromEntries((Object.keys(items) as ItemId[]).map((k) => [k, s.inventory[k] + (items[k] ?? 0)])) };
  return { state: { ...s, economy, inventory }, granted: { resources: credited, items } };
}
