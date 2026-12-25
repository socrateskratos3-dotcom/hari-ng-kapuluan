import type { PackId } from '../application';

/** Name, meaning and a few words. */
export const PACK: Readonly<Record<PackId, readonly [name: string, gloss: string, about: string]>> = {
  supot: ['Supot ng Perlas', 'Pouch of pearls', 'A small woven pouch. Enough for one nice thing.'],
  kabibe: ['Kabibe ng Perlas', 'Shell of pearls', 'A wide shell, filled to the edge. Carry it with two hands.'],
  baul: ['Baul ng Perlas', 'Chest of pearls', 'A carved chest that does not close any more. Nobody is sorry.'],
  araw: ['Handog ng Araw', 'Supporter set', 'For players who want to help this game grow. The court will know it was you.'],
};
export const pesos = (n: number): string => `₱${n.toLocaleString('en')}`;
