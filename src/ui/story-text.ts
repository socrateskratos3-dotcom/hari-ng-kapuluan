import type { ChoiceId } from '../application';

/** Chapter 3's two choices: what is asked, and for each option its name and what follows. All invented for this game. */
export const DECISION: Record<ChoiceId, { readonly title: string; readonly ask: string; readonly options: readonly (readonly [name: string, after: string])[] }> = {
  rations: {
    title: 'Who eats first?',
    ask: 'The granary is safe, but it will not last until the harvest. Marikit has counted it twice. “It is enough if we share it well,” she says. “You must say what well means.”',
    options: [
      ['Equal bowls, mine included', 'For a month your bowl is the same size as everyone’s. People notice. Nobody says anything, but nobody steals from the granary either.'],
      ['Those who work and guard eat first', 'The walls are mended and the watch is kept. At the well, two grandmothers stop talking when you walk by.'],
      ['Small shares for all, until the rain', 'Everyone is hungry, and everyone is equally hungry. It is not a thing people will sing about, but the rice lasts.'],
    ],
  },
  aid: {
    title: 'Whose rice is this?',
    ask: 'The storehouse holds sacks from all five peoples, stolen in the worst month of the year. Each sack still has its owner’s knot. Your own people have been hungry too.',
    options: [
      ['Send every sack home', 'Five boats leave with five peoples’ rice. On the coasts they count the sacks, and then they count them again, because none is missing.'],
      ['Send half home, and tell them why', 'You send half, with an honest letter. Most of them would have done the same. A few of them say so.'],
      ['Keep it. Dalisay bled for it', 'Your storehouse is full for the first time this year. You have the knots cut off the sacks. Everyone still knows whose they were.'],
    ],
  },
};
