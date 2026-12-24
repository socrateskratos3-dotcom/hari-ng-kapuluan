import type { HeroId, HeroRarity, SignatureKind } from '../application';

export const RARITY: Record<HeroRarity, readonly [name: string, gloss: string]> = {
  karaniwan: ['Karaniwan', 'common'], bihira: ['Bihira', 'rare'], dakila: ['Dakila', 'epic'], alamat: ['Alamat', 'legendary'],
};
/** Said when a hero answers the call. For real people it only describes, and never puts words in their mouth. */
export const ANSWER: Partial<Record<HeroId, string>> = {
  alon: '“I would have come sooner, but there was a wave. You understand. It was a very good wave.”',
  lagud: '“Your wall leans. I noticed from the road. I will fix it first, and then we can talk.”',
  salihah: '“I have three questions about your kingdom. The first will take all afternoon. Is there tea?”',
  agum: '“A fair price is one that both of us complain about. Good. I think I will like it here.”',
  sulayman: 'He looks over your walls and your river, as a man who has defended both.',
  lakandula: 'He enters slowly, greets every person in the hall, and only then sits down beside you.',
  gabriela: 'She rides in with the morning. The guards open the gate before anyone tells them to.',
  kudarat: 'The hall grows quiet when he enters. He asks to see your maps.',
  humabon: 'He looks at your harbor first, counts the boats, and nods.',
  diego: 'He arrives on foot, still carrying the letters he promised to deliver.',
  lamang: 'A rooster crows outside and an old post falls over. Then he walks in, very pleased with both.',
  humadapnon: 'A golden boat waits in the shallows. He has come a long way, and he is not tired.',
  labaw: 'The wind drops when he enters. He puts his sword down beside your seat, and stays standing.',
  bernardo: 'He ducks under the doorway, and then holds the beam up for a moment, because it was a little loose.',
  dagohoy: 'He comes down from the hills with a few quiet friends. None of them sits until he does.',
  urduja: 'She looks at your archers, then at the target, and moves the target further away.',
  aliguyon: 'He runs up the last hill, because walking takes too long, and offers his hand to everyone at the top.',
  nurjana: '“They told me that your kingdom needs brass. Everybody needs brass. Show me your fire, and then I will decide.”',
  taray: '“Who tied this knot? No, do not tell me. I would like to think well of everyone here.”',
  anwar: '“Is this the landing? Good. I hit something, but it was only small. I will fix it.”',
  sumuroy: 'He studies the sky, then your harbor, then you. Then he puts his oar down beside the door.',
  salamat: 'You did not see him come in. Neither did the guards. He bows, and hands you a letter that you were expecting tomorrow.',
  bantugan: 'People on the road have started singing before he reaches the gate. He looks a little embarrassed, and very ready.',
  handyong: 'He stops outside to repair your gate. Then he walks through it.',
  tambuli: '“Did you hear me coming? Good. Everybody did. That is the idea.”',
  naimas: 'She looks around the hall, says nothing for a while, and somehow you have already offered her a better room.',
  sikatuna: 'He brings his own cup, and a second one, which is for you.',
  kalangitan: 'The harbor bells ring twice. She walks through the hall without hurry, and the hall makes room.',
  palaris: 'He has walked for six days with a letter that hundreds of people have signed. He would like you to read all of it.',
  tuwaang: 'There is one flash, and no thunder. Then there is somebody at the door, and the dogs already like him.',
  agyu: 'He asks how many people live here, and how many roofs there are. Then he asks for a hammer.',
  kuyag: '“You have two roads and one narrow path. I will take the path. The view is better, and people have to stand in line.”',
};

export interface Imagined { readonly alt: string; readonly role: string; readonly about: string }
export const IMAGINED: Partial<Record<HeroId, Imagined>> = {
  tambuli: {
    alt: 'Tambuli, a tattooed woman of 38 in rope and horn armor, laughing, with a great shell horn raised beside her', role: 'Horn-captain and war leader · Mandirigma · Dagat-Pulo',
    about: 'Forty boats turn when she blows one note. Each tattoo is for a day when she brought everyone home, and she can tell you all their names. She has never learned to speak quietly.',
  },
  kuyag: {
    alt: 'Kuyag, a sturdy woman of 34 with a striped headband and rattan armor, a spear with her lunch tied to it over her shoulder and a tall shield beside her', role: 'Ridge defender · Mandirigma · Hagdanan',
    about: 'She has held one narrow path for twelve years, and most of it was waiting. She knows every goat by name, and shares her food with anyone who comes up politely.',
  },
  naimas: {
    alt: 'Naimas, a calm woman of 47 in a checked head cloth and a red striped blanket, holding a small brass scale and a string of shells', role: 'Quiet bargain-broker · Pantas · Amihan',
    about: 'People tell her their last price because the silence becomes too long. She has ended two feuds and one small war by asking what each side really needed. The answer was salt, both times.',
  },
  nurjana: {
    alt: 'Nurjana, a woman of 52 in a plum head cloth and leather apron, holding a shining brass vessel and tongs beside her furnace', role: 'Master brass-caster · Panday · Tatlong Kasultanan',
    about: 'Every house around the lake owns something she made, and is a little too proud of it. She has thrown away more good work than most smiths finish, and she can hear a crack before it happens.',
  },
  taray: {
    alt: 'Taray, a woman of 34 with a weaving shuttle in her hair, a loom beater on her shoulder and a coil of rope in her hand', role: 'Master weaver and engineer · Panday · Amihan',
    about: 'She wove sails first, then nets, then a bridge, and sees no difference between them. The wind on her coast has broken everything once. She takes notes.',
  },
  anwar: {
    alt: 'Anwar, a smiling man of 25 in dark green with a yellow head cloth, leaning on a bamboo boat pole', role: 'River-valley boatman · Mandaragat · Tatlong Kasultanan',
    about: 'He has carried rice, cattle, whole weddings and one very angry judge up and down the great river. He is shy with people and completely fearless with currents.',
  },
  marikit: {
    alt: 'Marikit, a woman of 45 in indigo, holding a bundle of bamboo writing slats', role: 'Ledger-keeper and envoy · Pantas · Ilaya',
    about: 'She writes down every debt, promise and harvest in Dalisay, and forgets none of them. Chiefs choose their words with care when she is in the room.',
  },
  habagat: {
    alt: 'Habagat, a sun-browned navigator in sea green, holding a carved steering paddle', role: 'Storm-reader navigator · Mandaragat · Dagat-Pulo',
    about: 'Named for the monsoon he was born in, he can smell a storm a day before it breaks. He knows every channel between the islands, and what each harbor will pay for.',
  },
  alon: {
    alt: 'Alon, a grinning young man in teal with a carved paddle over his shoulder', role: 'Paddle captain · Mandaragat · Dagat-Pulo',
    about: 'At 23 he is the youngest captain his island has trusted with a warboat. His crew sings off-key on purpose, because it makes the other boats lose their rhythm.',
  },
  salihah: {
    alt: 'Salihah, a woman of 36 in deep green with a gold head cloth, writing in a notebook by a lake', role: 'Scholar of the lake house · Pantas · Tatlong Kasultanan',
    about: 'She collects songs, family histories and good arguments from every house around the lake. People tell her things they have not told their own cousins, because she always writes them down correctly.',
  },
  agum: {
    alt: 'Agum, a weathered man of 44 in white and indigo cotton, carrying a bolt of cloth and a rope', role: 'Coastal trader-sailor · Mandaragat · Amihan',
    about: 'For thirty years he has sailed the windy coast with cloth, salt and news. He has never broken a promise, and he will tell you exactly what each of them cost him.',
  },
  lagud: {
    alt: 'Lagud, a strong man in earth brown, holding a squared stone', role: 'Terrace wall builder · Panday · Hagdanan',
    about: 'He can tell where a wall will break by laying his hand on it. He has rebuilt the same terrace three times after storms, and calls it the best work he has done.',
  },
};

/** Real people: the record is kept apart from invention (Decision 24, Bible §12). */
export interface Historical { readonly title: string; readonly alt: string; readonly record: string; readonly imagined: string }
export const HISTORICAL: Partial<Record<HeroId, Historical>> = {
  sumuroy: {
    title: 'Leader of the Samar uprising', alt: 'Artist’s idea of Agustin Sumuroy, a weathered sailor of 38 with a blue head cloth, a coil of rope and a heavy steering oar on a stormy coast',
    record: 'He was a pilot of ships from Palapag in Samar. In 1649, men of the Visayas were ordered to work in the shipyards of Cavite, far from home. Sumuroy led the people of Palapag against the order, and the uprising spread to other islands. It ended in 1650, when he was killed. Records disagree about his first name and some of the dates.',
    imagined: 'His face, clothes, oar, strength and part in this story. No portrait from his lifetime is known.',
  },
  salamat: {
    title: 'Chief of Tondo', alt: 'Artist’s idea of Magat Salamat, a man of 32 in midnight blue and gold, sheltering a small oil lamp at a river landing at night',
    record: 'He was a chief of Tondo, and most sources call him a son of Lakandula. In 1587 and 1588 he joined other chiefs around Manila in a secret plan to end Spanish rule, and sailed out to find allies. The plan was betrayed, and he was executed.',
    imagined: 'His face, clothes, strength and part in this story. No portrait from his lifetime is known.',
  },
  sikatuna: {
    title: 'Datu of Bohol', alt: 'Artist’s idea of Datu Sikatuna, a tattooed Visayan chief of 50 in wine red with a gold collar, holding out a cup of coconut shell on an evening beach',
    record: 'He was a chief of Bohol. In March 1565 he and Miguel López de Legazpi made a blood compact, the sandugo, as a sign of friendship. Sources disagree on the exact day and place. Another chief, Sigala, made a compact too, and some sources give him the higher rank. Bohol celebrates the Sandugo every July.',
    imagined: 'His face, clothes, tattoos, strength and part in this story. No portrait from his lifetime is known.',
  },
  palaris: {
    title: 'Leader of the Pangasinan uprising', alt: 'Artist’s idea of Juan de la Cruz Palaris, a lean man of 30 with a red neck cloth, a rolled petition in one hand and a broad field blade in the other, above salt beds at sunrise',
    record: 'He came from Binalatongan, today San Carlos City in Pangasinan. In November 1762 the people there rose against the tribute and the abuses of the provincial governor, and he became their leader. The uprising spread through the province and lasted until he was captured in January 1765. He was hanged in Lingayen that year.',
    imagined: 'His face, clothes, strength and part in this story. No portrait from his lifetime is known.',
  },
  dagohoy: {
    title: 'Leader of the Bohol uprising', alt: 'Artist’s idea of Francisco Dagohoy, a man of 42 in a plain abaca shirt and red head cloth, with a spear above the hills of Bohol',
    record: 'He was a village head in Bohol, born Francisco Sendrijas. In 1744, after a priest refused his brother a Christian burial, he led people into the hills to live free of Spanish rule. They held out until 1829, about 85 years, the longest uprising in Philippine history. The year of his death is not certain.',
    imagined: 'His face, clothes, strength and part in this story. No portrait from his lifetime is known.',
  },
  lapuLapu: {
    title: 'Chief of Mactan', alt: 'Artist’s idea of Lapu-Lapu, a tattooed Visayan warrior with a red headwrap and kampilan',
    record: 'He was a chief of Mactan who refused to submit to Ferdinand Magellan. Magellan was killed in the battle there on April 27, 1521.',
    imagined: 'His face, clothes, tattoos and words. No portrait from his lifetime is known.',
  },
  sulayman: {
    title: 'Ruler of Maynila', alt: 'Artist’s idea of Rajah Sulayman, a young ruler in crimson and gold on the wall of a river fort',
    record: 'He was a ruler of Maynila, at the mouth of the Pasig River. In 1570 he fought a Spanish force there. His fort was taken, and the town burned.',
    imagined: 'His face, clothes, strength and part in this story. No portrait from his lifetime is known.',
  },
  lakandula: {
    title: 'Ruler of Tondo', alt: 'Artist’s idea of Lakandula, an elder in blue and gold with a carved staff, in a riverside hall',
    record: 'He ruled Tondo, across the river from Maynila. He made peace with the Spanish in 1571. In 1574, after promises to his people were broken, he led a short revolt.',
    imagined: 'His face, clothes, strength and part in this story. No portrait from his lifetime is known.',
  },
  gabriela: {
    title: 'Leader of the Ilocos uprising', alt: 'Artist’s idea of Gabriela Silang, a woman in striped Ilocano weaving, raising a bolo beside her horse',
    record: 'Her husband Diego Silang led an uprising against Spanish rule in Ilocos. After he was killed in May 1763, she led it herself. She was captured and executed in Vigan that September.',
    imagined: 'Her face, clothes, strength and part in this story. No portrait from her lifetime is known.',
  },
  kudarat: {
    title: 'Sultan of Maguindanao', alt: 'Artist’s idea of Sultan Kudarat, a ruler in green and gold with a sheathed kris and a rolled map',
    record: 'He ruled the Sultanate of Maguindanao in Mindanao for much of the 1600s. He fought Spanish attacks, signed a peace treaty with Spain in 1645, and kept his sultanate independent.',
    imagined: 'His face, clothes, strength and part in this story. No portrait from his lifetime is known.',
  },
  humabon: {
    title: 'Ruler of Sugbu', alt: 'Artist’s idea of Rajah Humabon, a tattooed Visayan ruler in plum and gold at his trading port',
    record: 'He ruled Sugbu, today’s Cebu, a busy trading port, when Ferdinand Magellan arrived in 1521. He made an alliance with the Spanish and was baptized. Weeks after Magellan’s death, many of the remaining Spanish officers were killed at a feast he gave.',
    imagined: 'His face, clothes, strength and part in this story. No portrait from his lifetime is known.',
  },
  diego: {
    title: 'Leader of the Ilocos uprising', alt: 'Artist’s idea of Diego Silang, a courier in white with a blue and white Ilocano sash, raising a sheathed bolo at dawn',
    record: 'He carried letters between Ilocos and Manila. In 1762 he led an uprising in Ilocos against Spanish taxes and abuses, and made Vigan its center. He was shot by an assassin on May 28, 1763. His wife, Gabriela, led the uprising after him.',
    imagined: 'His face, clothes, strength and part in this story. No portrait from his lifetime is known.',
  },
};

/** Heroes of epics and legends: the tale people tell is kept apart from what this game made up. */
export interface Legend { readonly title: string; readonly alt: string; readonly tale: string; readonly imagined: string }
export const LEGEND: Partial<Record<HeroId, Legend>> = {
  urduja: {
    title: 'Warrior princess of Pangasinan tradition', alt: 'Artist’s idea of Princess Urduja, a woman of 29 in teal and gold with a longbow, above a gulf full of sailing ships',
    tale: 'A travel book from the 1300s, by Ibn Battuta, tells of a princess who led her own army and would marry only a man who could defeat her. Filipino tradition places her in Pangasinan. Many historians doubt that she lived, and nobody knows for certain where the land in the story was.',
    imagined: 'Her face, clothes, bow, age, strength and part in this story.',
  },
  bantugan: {
    title: 'Hero of the Darangen', alt: 'Artist’s idea of Prince Bantugan, a man of 30 in gold with a crimson and green malong, a kampilan and a carved shield above a highland lake',
    tale: 'The Darangen is the great epic song of the Maranao people of Lake Lanao, 72,000 lines long and recognized by UNESCO. Bantugan is its most famous hero, a prince of Bembaran. In a well-known episode he dies far from home, and his friends bring his soul back, so that he can stand up and defend his people again.',
    imagined: 'His face, clothes, age, strength and part in this story.',
  },
  kalangitan: {
    title: 'Lady of Tondo in tradition', alt: 'Artist’s idea of Dayang Kalangitan, a tall woman of 45 with long dark hair and a gold band, in teal and plum with a short staff, above the boats of Tondo',
    tale: 'In the traditions of the Tagalog and Kapampangan peoples, Kalangitan was a great lady who ruled on the Pasig River in the 1400s, and an ancestor of the later rulers of Tondo and Maynila. All of this was written down long after her time. No record from her own days is known, so nobody can say how much of it is history.',
    imagined: 'Her face, clothes, age, strength and part in this story.',
  },
  tuwaang: {
    title: 'Hero of the Tuwaang epic', alt: 'Artist’s idea of Tuwaang, a man of 28 with long hair and a red head cloth, in a beaded red jacket with a spear and a round shield, with wind and lightning around him',
    tale: 'The Tuwaang is a cycle of songs of the Manuvu people, who are also called Manobo or Bagobo, in the mountains of Mindanao. In one of them the wind brings him an invitation to a wedding, and he travels there on lightning. The scholar E. Arsenio Manuel wrote down two of the songs in the 1950s.',
    imagined: 'His face, clothes, weapons, strength and part in this story.',
  },
  agyu: {
    title: 'Hero of the Ulahingan and the Olaging', alt: 'Artist’s idea of Agyu, a broad grey-haired man of 55 in blue, red and white patchwork cloth, with a great wooden mallet on his shoulder, above a village that is being built',
    tale: 'Agyu is the great leader in the epic songs of the Manobo, Bukidnon and other peoples of Mindanao, and several of them count him as an ancestor. Other heroes look for a bride or a rival. Agyu looks for a home where all of his people can live in peace. The songs call it Nalandangan.',
    imagined: 'His face, clothes, tools, age, strength and part in this story.',
  },
  handyong: {
    title: 'Hero of the Ibalong', alt: 'Artist’s idea of Handyong, a large bearded man of 45 in green with a leather vest and a great axe on his shoulder, in a valley below a volcano',
    tale: 'The Ibalong is an epic of Bicol, and only a part of it, 60 stanzas long, was written down. In it, Handyong clears the land of monsters and gives the people just laws. Only Oryol, the clever serpent, he could never defeat. In the end she came to admire him.',
    imagined: 'His face, clothes, tools, strength and part in this story.',
  },
  aliguyon: {
    title: 'Hero of the Hudhud', alt: 'Artist’s idea of Aliguyon, a grinning young man in red, black and white Ifugao weaving, with a spear and a tall shield above rice terraces',
    tale: 'The Hudhud are long chants of the Ifugao people, sung at harvest and recognized by UNESCO. In one of them, Aliguyon fights Pumbakhayon, the son of his father’s enemy. After three years neither has won. They respect each other so much that they make peace, and their families are joined.',
    imagined: 'His face, clothes, strength and part in this story.',
  },
  lamang: {
    title: 'Hero of Biag ni Lam-ang', alt: 'Artist’s idea of Lam-ang, a grinning young man in striped Ilocano weaving with a spear, a white rooster and a brown dog',
    tale: 'In this Ilocano epic, he could speak on the day he was born and chose his own name. He went to look for his father, and won the hand of Ines Kannoyan with the help of his rooster and his dog. Later a great fish swallowed him, and he was brought back to life.',
    imagined: 'His face, clothes, strength and part in this story.',
  },
  humadapnon: {
    title: 'Hero of the Hinilawod', alt: 'Artist’s idea of Humadapnon, a calm man in turquoise and gold on the prow of a golden boat under the moon',
    tale: 'The Hinilawod is a long epic of Panay, still chanted by the Panay Bukidnon people. In it, Humadapnon sails in a golden boat to find Nagmalitong Yawa, the woman he saw in a dream. When he is held captive on the way, she is the one who sets him free.',
    imagined: 'His face, clothes, strength and part in this story.',
  },
  labaw: {
    title: 'Hero of the Hinilawod', alt: 'Artist’s idea of Labaw Donggon, a powerful tattooed man in crimson and gold with a glowing sword before a storm',
    tale: 'He is the eldest of three brothers in the Hinilawod, the long epic of Panay. He grew up on the day he was born. He fought Saragnayan, the lord of darkness, for a very long time and was held prisoner, until his sons came to free him.',
    imagined: 'His face, clothes, sword, strength and part in this story.',
  },
  bernardo: {
    title: 'Strongman of Tagalog legend', alt: 'Artist’s idea of Bernardo Carpio, a giant with broken chains on his wrists, holding back a cliff with one hand',
    tale: 'In a Tagalog legend he stands between two mountains near Montalban, in Rizal, and keeps them from crashing together. When the ground shakes, people say that Bernardo Carpio has moved. Some tell that he will come free one day and help his people.',
    imagined: 'His face, clothes, strength and part in this story.',
  },
};

/** The special skill in front of one kind of troops. PROVISIONAL - NOT CANON: the names. */
export const STRIKE_NAME: Record<HeroId, string> = {
  bagwis: 'First Through the Gate', lapuLapu: 'Stand in the Shallows', marikit: 'Every Debt Remembered', habagat: 'Monsoon Wind', alon: 'Off-key Rowing Song', lagud: 'Wall That Never Leans', salihah: 'The Weak Point', agum: 'Thirty Years at Sea',
  sulayman: 'Hold the River Fort', lakandula: 'The Elder Speaks', gabriela: 'Ride at Dawn', kudarat: 'Know the Ground', humabon: 'A Harbor Full of Sails', diego: 'Word to Every Town', lamang: 'Rooster and Dog', humadapnon: 'Moonlit Landing', labaw: 'Before the Storm', bernardo: 'Hold the Mountain',
  dagohoy: 'The Hills Are Ours', urduja: 'Rain of Arrows', aliguyon: 'Spear for Spear', nurjana: 'Voice of the Great Gong', taray: 'Pull the Loose Thread', anwar: 'With the Current',
  sumuroy: 'Turn the Whole Coast', salamat: 'Lamps on the River', bantugan: 'The Song Begins', handyong: 'Clear the Land', tambuli: 'One Long Call', naimas: 'A Long Silence',
  sikatuna: 'Share the Cup', kalangitan: 'The Hall Goes Quiet', palaris: 'For All of Pangasinan', tuwaang: 'On the Lightning', agyu: 'Nobody Left Outside', kuyag: 'One at a Time, Please',
};
/** What only this hero does. PROVISIONAL - NOT CANON: the names. */
export const SIGNATURE: Partial<Record<HeroId, string>> = {
  alon: 'Crew in Good Spirits', lagud: 'Straight Walls', salihah: 'Known in Every House', agum: 'A Fair Price', sulayman: 'Walls of Maynila', lakandula: 'Open Hand of Tondo', gabriela: 'The Uprising Rides On', kudarat: 'Long Resistance',
  humabon: 'Port of Sugbu', diego: 'Call of Ilocos', lamang: 'Back to Life', humadapnon: 'Golden Boat', labaw: 'Grown in a Day', bernardo: 'Holder of Mountains',
  dagohoy: 'Eighty-Five Years', urduja: 'Princess of the Fleet', aliguyon: 'Equal of Any Rival', nurjana: 'Cast Without a Crack', taray: 'Everything Is Weaving', anwar: 'Knows Every Bend',
  sumuroy: 'Pilot of Palapag', salamat: 'Allies in the Dark', bantugan: 'Called Back', handyong: 'Laws of Ibalong', tambuli: 'Forty Boats, One Note', naimas: 'The Last Price',
  sikatuna: 'Friend of Strangers', kalangitan: 'Lady of the River', palaris: 'The Province Rises', tuwaang: 'Invited by the Wind', agyu: 'Home of His People', kuyag: 'Knows Every Path',
};
export const SIGNATURE_TEXT: Record<SignatureKind, (pct: number) => string> = {
  army: (n) => `When leading, your army can be ${n}% larger.`, saved: (n) => `When leading, ${n}% more of the troops who fall are only wounded.`, might: (n) => `When leading, all your troops fight ${n}% better.`,
  voyage: (n) => `As a ship’s captain, voyages take ${n}% less time.`, trade: (n) => `Once in your court, trade gives you ${n}% more.`, build: (n) => `Once in your court, buildings take ${n}% less time.`,
};
