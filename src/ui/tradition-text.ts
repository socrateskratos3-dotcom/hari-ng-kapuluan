import type { FactionId } from '../application';

/** PROVISIONAL - NOT CANON: what a kingdom can be known for. Learned from a neighbor, not taken from them. */
export const TRADITION: Readonly<Record<FactionId, readonly [name: string, about: string, chosen: string]>> = {
  ilaya: ['The honest scale', 'Traders come from far away, because here a weight is a weight.', 'A scale hangs in the middle of your market now. Children use it to weigh their cats. It is always right.'],
  dagatPulo: ['The boat builders', 'Plank to plank, with pegs of hard wood, and never one nail.', 'Your beach smells of fresh wood from morning to night. Even the benches in your hall have begun to look like boats.'],
  hagdanan: ['The keepers of the field', 'Water, stone and patience. The harvest belongs to everyone who bent down for it.', 'The elders on the hill send you a jar of seed rice, older than your grandmother. It grows as if it had been waiting.'],
  kasultanan: ['The masters of metal', 'Brass that sings, and a wavy blade that takes a whole season.', 'There is always one hammer ringing somewhere in your town. People say they sleep badly when it stops.'],
  amihan: ['The weavers', 'A cloth can hold a name, a road and a promise, if you know how to read it.', 'Visitors leave your court with a cloth over the shoulder. Wherever they go, somebody asks where it is from.'],
};
