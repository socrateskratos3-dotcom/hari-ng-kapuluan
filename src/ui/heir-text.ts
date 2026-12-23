import type { Aptitude, JourneyId } from '../application';

/** PROVISIONAL - NOT CANON: every title, place and story here. {name} is the heir. */
export const TITLES: Readonly<Record<Aptitude, readonly [string, string, string, string]>> = {
  pamamahala: ['Friend of the Fields', 'Keeper of Promises', 'Voice of the Council', 'Pillar of the Kingdom'],
  digma: ['Eyes of the Shore', 'Shield of the Villages', 'Captain of the Border', 'Storm of the Straits'],
  kalakalan: ['Friend of the Harbor', 'Reader of Winds', 'Master of Markets', 'Bridge of the Islands'],
};
export const titleName = (best: Aptitude, title: number): string => (title > 0 ? TITLES[best][Math.min(title, 4) - 1]! : 'No title yet');

interface Told { readonly happens: string; readonly options: readonly (readonly [answer: string, after: string])[] }
export const JOURNEY: Readonly<Record<JourneyId, { readonly name: string; readonly about: string; readonly stories: readonly Told[] }>> = {
  fields: {
    name: 'The rice fields', about: 'Live and work with a farming family for a while.',
    stories: [
      { happens: 'Two families both said the water was theirs this week. The whole field went quiet and looked at {name}.', options: [['“I asked each of them to show me their driest corner.”', 'The driest corner got the water first. Both families grumbled, and both used the same plan the next week.'], ['“I picked up a spade and dug a second channel.”', 'By the third hour, both families were digging too. There was enough water after all.']] },
      { happens: 'The old farmer who taught {name} to plant is too tired to finish before the rain.', options: [['“I stayed and planted by torchlight until it was done.”', 'The rows are not straight. The old farmer says they are the best rows in the valley.'], ['“I went from house to house and asked everyone for one hour.”', 'Eleven neighbors came. Nobody had asked them before.']] },
    ],
  },
  watch: {
    name: 'The watch house', about: 'Learn to read the shore with the old guards.',
    stories: [
      { happens: 'At dawn, {name} saw a sail that nobody was expecting. The guards were still asleep.', options: [['“I rang the gong. All of it.”', 'It was a fishing boat. The guards were not angry. “The day you do not ring it,” they said, “it will not be a fishing boat.”'], ['“I counted the oars first, then woke the captain.”', 'Six oars, no shields: fishers. The captain now lets {name} keep the morning count.']] },
      { happens: 'The guards bet that {name} could not carry the signal wood up the hill in one trip.', options: [['“I carried it. My arms still hurt.”', 'The signal fire burned bright that night, and the guards carried {name} back down.'], ['“I made a deal: they carry it, and I cook for a week.”', 'The wood went up in no time. The rice was burned on the first day, and much better by the seventh.']] },
    ],
  },
  market: {
    name: 'The harbor market', about: 'Help a trader and learn what things are worth.',
    stories: [
      { happens: 'A sailor paid with one gold bead too many, and was already walking away.', options: [['“I ran after him and gave it back.”', 'The sailor told the whole harbor. People came to the stall just to see the honest one.'], ['“I asked the trader what we do here, and we wrote a rule.”', 'A small jar stands at every stall now, for things that were paid twice. Most of it finds its way home.']] },
      { happens: 'Two traders from far islands wanted to trade, but did not share one single word.', options: [['“I drew it in the sand for them.”', 'Fish, cloth, a sun and two moons. They laughed, and they shook hands on it.'], ['“I stood between them until they stopped shouting.”', 'They were not angry at all, it turned out. That is just how loud they talk.']] },
    ],
  },
  highlands: {
    name: 'The high terraces', about: 'Walk to the mountain villages and speak in your name.',
    stories: [
      { happens: 'A terrace wall had fallen, and three villages each waited for another one to begin the repair.', options: [['“I laid the first stone, and asked each village for the next.”', 'Now the wall has stones from all three villages in it. They argue about whose are the strongest.'], ['“I offered cloth from our looms for every ten stones.”', 'The wall was done in four days. The cloth was finished in three.']] },
      { happens: 'The elders asked {name} to speak at their council, and nobody had warned {name}.', options: [['“I told them what I do not know yet, and asked them to teach me.”', 'The elders were quiet for a long time. Then the oldest one moved over and made a place on the mat.'], ['“I told them we would come if anyone attacks them. And I meant it.”', 'They have heard promises before. This time they asked for the name of the one who made it.']] },
    ],
  },
  coast: {
    name: 'The long patrol', about: 'Sail the coast with a guard crew and keep the villages safe.',
    stories: [
      { happens: 'Smoke rose from a village on the shore, and black sails were leaving it.', options: [['“We cut them off at the reef.”', 'The raiders dropped what they had taken to go faster. All of it went back up the beach.'], ['“We went to the village first.”', 'Every fire was out by evening, and nobody was lost. The sails got away, but the village did not.']] },
      { happens: 'The patrol caught a lone raider, hardly more than a boy, who had been left behind.', options: [['“He showed us where they hide their iron.”', 'Then {name} gave him food and a seat in the boat. He rows well.'], ['“I asked where his home was, and we took him there.”', 'His mother runs the biggest fish market on that coast. She will not forget this.']] },
    ],
  },
  islands: {
    name: 'The far islands', about: 'Carry your greetings and goods across open water.',
    stories: [
      { happens: 'A storm held the ship on a small island for days, and the islanders shared the last of their food.', options: [['“I opened our cargo and paid for every meal twice.”', 'They sent the ship home full of trade goods, and with a promise to be first in line next year.'], ['“I wrote down everything they were short of.”', 'The next boat out carries the whole list. Someone on that island has already named a goat after {name}.']] },
      { happens: 'The island’s ruler offered a good price, but only if {name} would win a boat race first.', options: [['“I lost by a whole boat, and laughed the loudest.”', 'The price was better than the first offer. “I trade with people I enjoy,” said the ruler.'], ['“I won. By this much.”', '{name} holds up two fingers, very close together. The prize money is in the chest.']] },
    ],
  },
};
export const BORDER_NAME = 'Border raiders';
export const SUCCESSOR_LINE = '“I will learn everything you can teach me,” says {name}. “So please, take your time.”';
