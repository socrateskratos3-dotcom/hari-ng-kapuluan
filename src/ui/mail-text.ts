import type { LetterId, TownId, Writer } from '../application';

/** PROVISIONAL - NOT CANON. All writers are original characters. */
export const LETTER: Record<LetterId, { readonly title: string; readonly lines: readonly string[] }> = {
  welcome: { title: 'The keys of your house', lines: ['I have served this house since before the roof stopped leaking. It still leaks a little, over my desk.', 'From today I will bring you every letter that reaches Dalisay. The angry ones I will read to you slowly, so that they sound kinder.'] },
  gate: { title: 'About the river', lines: ['We won, and everyone who marched out has marched back. I counted twice, because you looked worried.', 'Next time, please do not stand so close to the front. The troops fight better when they are not all watching you.'] },
  granary: { title: 'We need a bigger book', lines: ['Three new families came this morning with their pots, their dogs and one very old rooster. They heard that people here are listened to.', 'I have run out of pages for names. It is the best trouble I have had in years.'] },
  ledger: { title: 'One line in my book', lines: ['I write down every debt in Dalisay. Last night I found one with your name on it: the day you began, an old woman gave you water and you promised to repay her.', 'I have paid her. She laughed, and told me that the king remembers. So now, please, remember.'] },
  channel: { title: 'From the river mouth', lines: ['The wind turned two days early, and the traders are here before their beds are ready. I told them the king planned it so.', 'They believe me. If anybody asks, you can smell the weather.'] },
  river: { title: 'Quiet nights', lines: ['I walked the whole river alone last night, with no torch. A year ago I would not have done that with fifty troops.', 'Children were fishing where we fought. I did not tell them. I asked if the fish were biting.'] },
  strait: { title: 'The strait is open', lines: ['I counted forty sails today, all colors, none of them black. My eyes were wet. It was the salt.', 'Come to the shore some evening. You should see what you did. From the throne it is only numbers.'] },
  dark: { title: 'The year in my book', lines: ['I kept the page of the dark days clean of blots, though my hand shook. Someone will read it when we are gone.', 'At the bottom I wrote: nobody in Dalisay was sent away hungry. Then I checked it house by house, to be sure that it was true. It is.'] },
  islands: { title: 'After everything', lines: ['Envoys are waiting from every shore. I have asked them to wait until you have eaten.', 'They call you the ruler of the islands now. I remember somebody who could not find the storehouse. Both are welcome at my desk, where the roof still leaks.'] },
  star: { title: 'It fell in the rice', lines: ['Last night a star fell into the south field. This morning a farmer brought me what was left of it, still warm, in his best cooking pot.', 'The smith says that it is iron, but not from any mine. There is enough here for one weapon. You must choose whose. The farmer would like his pot back.'] },
  towers: { title: 'What the visitors say', lines: ['A trader asked me today for the road to the great city. I gave him directions for quite some time before I understood that he meant us.', 'I did not correct him.'] },
  elders: { title: 'A request from the elders', lines: ['The elders have met, and they have a complaint. They say that nothing is wrong, and they do not know what to talk about.', 'They send you their best advice anyway, and ask you not to improve everything at once.'] },
  alonJoins: { title: 'Sorry about the noise', lines: ['My crew has arrived, and we sang all the way up the river. If your neighbors complain, tell them that we sing worse when we are sad.', 'Give me any boat that floats. The others I can fix with rope and confidence.'] },
  lagudJoins: { title: 'Your north wall', lines: ['I put my hand on your north wall this morning. It is a good wall. It is also leaning, but it does not know that yet.', 'I have started on it. Please ask people not to sit there until I am done.'] },
  salihahJoins: { title: 'A question for you', lines: ['I am writing the history of your house, and three people have told me three different stories of the day you took your seat.', 'I will write down all three. But I would like yours too, and I would like it to be the true one.'] },
  anwarJoins: { title: 'I found the shallow part', lines: ['I am sorry about the noise at the landing. That was me, finding the shallow part. It is marked with a stick now.', 'If you ever need to go somewhere by river, please ask me. I know where everything is, because I have hit most of it.'] },
  tarayJoins: { title: 'Your bridge', lines: ['I walked over your bridge four times today. The first time was to cross it. After that I was only worried.', 'Rope is just weaving that has to be right. Give me two days and somebody who is not afraid of heights.'] },
  nurjanaJoins: { title: 'Listen to this', lines: ['Strike a good gong once and it tells you who made it. I struck yours this morning. It told me that somebody was in a hurry.', 'I will cast you a new one. It takes as long as it takes. Until then, here is some metal I was saving for work worth doing.'] },
  agumJoins: { title: 'What I promised', lines: ['I told you that I would come when the wind turned. It turned four days ago. I am sorry, I stopped to return a rope.', 'I brought salt, news and cloth. The salt is good. The news you should hear sitting down, but it can wait until after dinner.'] },
  hiyasFirst: { title: 'After our talk', lines: ['Most kings speak to me of pearls. You asked about the people who dive for them.', 'I have not decided anything. But I have told my boat to wait a few more days.'] },
  ligayaFirst: { title: 'From the high channel', lines: ['The water is low this week, and still nobody has quarreled. I told them about you, and they asked if you can carry stones.', 'I said that I would find out.'] },
  mayumiFirst: { title: 'Your boats', lines: ['I looked under every boat in your harbor. I will not write here what I said, because your steward reads these.', 'Two of them can be saved. The third should be a table.'] },
  sinagFirst: { title: 'A fair price', lines: ['You did not bargain with me the other day. In my country that is either very polite or very foolish.', 'I have thought about it, and I believe it was polite. Next time, please bargain. It is more fun.'] },
  himigFirst: { title: 'Somebody wrote this for me', lines: ['I am saying this, and your steward is writing it, very fast. Hello, Masinop. No, write that too.', 'Thank you for the evening. The new verse has a second foot in it now, so that the first one is not alone.'] },
  sidlakFirst: { title: 'Tomorrow', lines: ['Before the sun. Eat something first, but not much.', 'You did well today. I do not say it in the yard, because then everybody wants one.'] },
  himigHome: { title: 'Good morning, song', lines: ['I am learning my letters. This is the first thing I have written by myself, and it took me since before the rooster.', 'It says: I am home.'] },
  sidlakHome: { title: 'I let you sleep', lines: ['The sun is up, and I have not woken you. Please note the date, because it will not happen again.', 'I did my forms in the yard, and then I stood at the door for a while. I counted the ways out of the room, and then I noticed that I did not want one.'] },
  hiyasHome: { title: 'To find on your desk', lines: ['You were still asleep when I left for the harbor, with a map on your face. I moved the map.', 'I have lived in many good houses. This is the first where I have unpacked everything.'] },
  ligayaHome: { title: 'The first morning', lines: ['I woke before the sun to open the channel, and then I remembered where I am. So I opened the window.', 'The hills will always be mine to care for. It is good to have somebody to tell about them in the evening.'] },
  mayumiHome: { title: 'Number forty-two', lines: ['I have started a new boat. It is small, only for two, and it is no use for war or for trade.', 'Do not tell the harbor. They will ask what it is for, and I do not want to explain that it is for nothing at all.'] },
  sinagHome: { title: 'In my accounts', lines: ['I keep a page for what I gave up to come here, and a page for what I found. I like to be fair.', 'I closed the book last night. The second page was full, and I had run out of room for the small things.'] },
};
/** A friend's note of the day. */
export const DAILY: Record<TownId, string> = {
  uhay: 'It rained in the right place at the right time. I am not saying it was you. I am saying thank you, in case it was.',
  agos: 'Seven streets, one full jar, and not one drop spilled. Nobody saw it, so I am telling you.',
  laot: 'The big fish came back. It is bigger now. I have a witness, but he is also a fisherman.',
  sigla: 'I sat on our bench today. It is too long for one person. Come when you can.',
  habi: 'I made a mistake in the pattern this morning, and it looks better than the pattern. I am keeping it.',
  magat: 'A quiet night at the gate. One goat tried to come in without giving its name.',
  kidlat: 'I ran to the river and back before my mother finished calling me. This letter was fast too, right?',
  dayo: 'I am three villages away, and they are asking about your town. I told them the truth, and nobody believed me.',
  pili: 'The first ripe one of the tree is always for a friend. The birds got it. This is the second one.',
  tukod: 'I fixed the step you always trip on. Please do not trip now out of habit.',
};
export const WRITER: Record<Exclude<Writer, TownId>, string> = {
  masinop: 'Masinop, your steward', bagwis: 'Bagwis', marikit: 'Marikit', habagat: 'Habagat', alon: 'Alon', lagud: 'Lagud', salihah: 'Salihah', agum: 'Agum', anwar: 'Anwar', taray: 'Taray', nurjana: 'Nurjana',
  hiyas: 'Hiyas', ligaya: 'Ligaya', mayumi: 'Mayumi', sinag: 'Sinag', himig: 'Himig', sidlak: 'Sidlak',
};
