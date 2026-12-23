import type { ChoiceId } from '../application';

/** The story's choices: what is asked, and for each option its name and what follows. All invented for this game. */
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
  rafts: {
    title: 'The raft town',
    ask: 'The rafts will not last until morning. Dalisay’s harbor is the only safe water that they can reach. Their queen is still at war with you. “They are not at war with anyone,” says Hiyas, who is already in a boat.',
    options: [
      ['Open the harbor tonight', 'Every boat in Dalisay goes out with a lamp. By dawn there are goats in the market and strangers asleep in the throne room. In the kitchen, someone is teaching your cook a new way to burn rice.'],
      ['Send ropes and shipwrights', 'Your shipwrights work all night, up to the neck in the sea. The town holds. In the morning each of them has been given a small tree in a clay pot, and does not know what to say.'],
      ['Keep the harbor closed until she yields', 'You count the lamps on the water until you stop wanting to know the number. The town holds, by itself. Broken timber washes up on your beach for a week.'],
    ],
  },
  shore: {
    title: 'A place on the map',
    ask: 'The war is over, and the people without a shore are still without one. The leaders of the five peoples are here, and so is Unos. She does not ask for anything. She has put her crown on the empty part of the map, to hold it flat.',
    options: [
      ['A shore in Dalisay, next to ours', 'They plant the small trees before they build the houses. In the first year there are nineteen quarrels about the well. In the second year there is a wedding. In the third, nobody remembers which side of the well was whose. Unos sits under the first tree that is taller than she is, and she sleeps until noon.'],
      ['A village on every coast', 'Nineteen villages, on five coasts. Each has the name of an island. The Ilaya traders put all of them in the ledger, in the column for friends. Once a year, nineteen boats meet in the middle of the sea, at a place where there is nothing to see, and stay for a night.'],
      ['The open sea', 'They never settle. They carry your letters, your salt and your songs from shore to shore, and every harbor keeps a place for them. On the Council’s map there is now a small boat, drawn in the middle of the sea. It has no name under it, because it keeps moving.'],
    ],
  },
};
