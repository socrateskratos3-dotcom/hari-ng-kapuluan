import type { HeroId, OutfitNeed } from '../application';

/** PROVISIONAL - NOT CANON: every outfit is made up for this game. `alt` describes the painting. */
export const OUTFIT: Partial<Record<HeroId, { readonly first: string; readonly name: string; readonly gloss: string; readonly about: string; readonly alt: string }>> = {
  bagwis: { first: 'River guard', name: 'Bantay-Gabi', gloss: 'Night Watch', about: 'Braided abaca over blue cloth, and feathers on one shoulder. The torches of the river fort do the rest.', alt: 'Bagwis at night in braided cord armor with brown feathers on one shoulder, the spear over the other' },
  lapuLapu: { first: 'Chief', name: 'Handa sa Laban', gloss: 'Ready for Battle', about: 'A barote of knotted cord and dark carabao horn, the armor of Visayan warriors.', alt: 'Artist’s idea of Lapu-Lapu in cord and horn armor, with a kampilan and a tall carved shield, in the surf at dawn' },
  marikit: { first: 'Ledger-keeper', name: 'Gabi ng Pista', gloss: 'Festival Night', about: 'Plum cloth, gold thread, and jasmine in her hair. The ledger comes to the festival too.', alt: 'Marikit in plum and gold festival clothes with white jasmine in her hair, holding bamboo writing slats' },
  habagat: { first: 'Navigator', name: 'Kabilugan ng Buwan', gloss: 'Full Moon', about: 'White cotton with waves in green and gold, worn on the nights when the sea is kind.', alt: 'Habagat in a white vest with green waves and shell necklaces on a lamp-lit boat under a full moon' },
  gabriela: { first: 'Leader', name: 'Sulo sa Dilim', gloss: 'Torch in the Dark', about: 'An indigo jacket and a striped cloak from home, for riding when nobody else dares to.', alt: 'Artist’s idea of Gabriela Silang at night in an indigo jacket and striped cloak, with a torch and a bolo' },
  labaw: { first: 'Storm', name: 'Bagong Umaga', gloss: 'New Morning', about: 'White and gold, for the morning after the darkness was beaten.', alt: 'Artist’s idea of Labaw Donggon in white and gold clothes before a sunrise over the sea' },
};
export const NEED: Record<OutfitNeed['kind'], (n: number, hero: string) => string> = {
  level: (n, hero) => `Raise ${hero} to level ${n}`, weapon: (n, hero) => `Raise the weapon of ${hero} to level ${n}`, friends: (n) => `Win ${n} friends in your town`,
  stage: (n) => `Win campaign Stage ${n}`, hard: (n) => `Win ${n} hard stages`, floor: (n) => `Reach floor ${n} of the watchtower`,
};
