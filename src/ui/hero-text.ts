import type { HeroId, HeroRarity } from '../application';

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
};

export interface Imagined { readonly alt: string; readonly role: string; readonly about: string }
export const IMAGINED: Partial<Record<HeroId, Imagined>> = {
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
};
