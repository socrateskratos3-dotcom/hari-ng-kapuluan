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
  forge: {
    title: 'The forge town',
    ask: 'You can feel the heat of the ground through your sandals. Four thousand people live under this mountain, and they will not go, because they believe that it wakes when the hammers stop. Habagat puts his hand into the well, and takes it out again quickly. “Tonight, or next month,” he says. “I would not stay to find out.”',
    options: [
      ['Take their place at the anvils', 'Your soldiers strike, so that the families can pack. They have no feeling for it at all. By midnight, four thousand people are sitting in the boats and laughing at them. The mountain does not wake. Perhaps it was listening too.'],
      ['Build boats, and wait with them', 'Your shipwrights put forty boats on the black steps, and nobody says a word. The next morning, someone has left a pillow in one of them. By evening there are three hundred.'],
      ['Take back the iron, and march on', 'You load what was yours and go on up the mountain. Behind you the hammers strike a little faster than before. After a while you notice that your whole army is walking in time with them.'],
    ],
  },
  gong: {
    title: 'The great gong',
    ask: 'The mountain burned for nine days. When the last boat had counted its people, nobody was missing. Now there is land where the sea was: black, warm, and larger than before. Four thousand smiths stand on your beach and look at it. The great gong stands there too. It was the last thing that they carried, and it took six ships. “It is yours,” says Alipato. “A good part of it is your pots.”',
    options: [
      ['It goes home with them', 'Nothing grows on the new land yet, except for one fern. They build around the fern. Every house has its door on the side of the boats. The gong hangs at the landing, and they strike it once each evening, so that everyone knows they are still there. And each evening, somebody on your shore answers with a pot.'],
      ['A gong for every coast', 'Alipato melts it down. It takes him a year, and he sings the whole time, badly. Now there is a gong on every coast, and when one is struck, all the others answer, and the boats go out. The first to ring is your own. Your cook has burned the rice.'],
      ['In Dalisay, in front of the palace', 'People cross the sea to strike it, and they pay for it, until your neighbors ask you for some peace before breakfast. Alipato has a forge behind your kitchen now. At night he still lies down with one ear on the ground. It is quiet. And at last, so is he.'],
    ],
  },
  path: {
    title: 'The village in the trees',
    ask: 'They have lived up here for three generations, and no map shows them. Now you have seen them, and so has your whole army. An old man holds out a cup of water to you, because you are a guest, and his hand is shaking. “How many people are you going to tell?” he asks.',
    options: [
      ['“Nobody. And we brought rice.”', 'Your soldiers carry the sacks over the bridge, one at a time, and look very hard at their own feet the whole way. When they are asked about it at home, they all tell the same story. It is about a remarkable flower.'],
      ['“I will ask you before I tell anybody.”', 'He thinks about that for a long time. “Nobody has ever asked us first,” he says. Then he drinks the water himself, laughs, and goes to get you another cup.'],
      ['“The five peoples need this wood.”', 'It is true, and nobody up here says that it is not. They show you where the fallen trees are. They do it quickly and politely. When you look back from the bridge, every lamp is out.'],
    ],
  },
  wood: {
    title: 'The oldest tree',
    ask: 'There is enough wood on this hill for every boat that the families need, and for a hundred years after that. The shipbuilders have come up behind you. They look at the tree, and one by one they put down their axes. “I am too old to keep turning signposts,” says Ulop. “So you say it, king. Who comes in?”',
    options: [
      ['Nobody. Leave the forest in peace', 'The boats are built from what the storm had thrown down, plank by plank, and it takes twice as long. On the day of the launch a boat comes out of the fog that nobody ordered. It is perfect. There is no name on it, only leaves.'],
      ['One path, and all five peoples keep it', 'Each people sends one guard and one gardener. For every tree that goes out, ten small ones go in, and Ulop counts them. She has never been so busy, or so rude, or slept so well. The signs all tell the truth now, except one. She says that she needs one.'],
      ['The king’s forest, and the king’s wood', 'You mark the trees that may be cut, and there are fewer than your builders hoped. Ulop walks behind you with her staff and argues about each of them. She wins almost every time. You begin to think that this is why you brought her.'],
    ],
  },
};
