import type { EndingId, FactionId } from '../application';

/** The three endings (Bible §19, SYS §19). All words invented for this game. */
export const ENDING: Record<EndingId, { readonly name: string; readonly title: string; readonly alt: string; readonly story: readonly string[] }> = {
  consensus: {
    name: 'Consensus', title: 'Hari ng Kapuluan, by consent',
    alt: 'Your ruler sits in a circle of leaders from many shores, all at the same height, their hands raised in agreement',
    story: [
      'Nobody announces you. You sit down on a mat like the others, and for a while everyone talks about boats, tolls and the price of salt.',
      'Then the oldest person in the circle raises a hand and says your name, and after it a title that has not been used in living memory. One hand goes up, and another. You count them, out of habit. Then you stop counting.',
      'Hari ng Kapuluan. It is not a crown. It is a promise that the shores made to each other, and asked you to keep.',
    ],
  },
  arms: {
    name: 'By arms', title: 'Hari ng Kapuluan, by arms',
    alt: 'Your ruler stands alone in a great hall at sunset, with only two leaders near, and soldiers and warboats waiting outside',
    story: [
      'The hall was built for hundreds. Most of the mats are empty.',
      'You won the sea, and nobody disputes it. Some bow because they are grateful. Some bow because they have counted your boats. From where you stand, it is hard to tell which is which.',
      'Hari ng Kapuluan. You have the title, and the fleet to hold it. The trust will have to come after, one shore at a time.',
    ],
  },
  council: {
    name: 'The Council restored', title: 'Ruler of Dalisay, who restored the Council',
    alt: 'Your ruler walks down a landing to a small boat, while leaders talk in the council hall behind and one raises a hand in farewell',
    story: [
      'Someone offers you the title, politely. The others look at the floor. You know what it means when people look at the floor.',
      '“No,” you say. “You had a Council once. Have it again.” You put Tuklaw’s harbor keys in the middle of the circle, one for each shore, and you stand up.',
      'By the time you reach your boat, they are already arguing. It is the best sound you have heard all year.',
    ],
  },
};
/** What each ally does at the Council. */
export const AT_COUNCIL: Record<FactionId, string> = {
  ilaya: 'The Ilaya envoy opens the ledger, crosses out the word “debts” above your name, and writes “friends”.',
  dagatPulo: 'The Dagat-Pulo captains arrive late, singing, with enough fish for everyone.',
  hagdanan: 'The elders of Hagdanan came all the way down from the hills. They say that they have no king, and that they will listen to you anyway.',
  kasultanan: 'Tabid, Lawa and Ilog send three speakers, who disagree about everything except you.',
  amihan: 'The weavers of the Amihan Coast bring one long cloth. Every shore finds its own color in it.',
};
/** What the court is like afterwards, by how the ruler has judged. */
export const JUDGED = {
  kind: 'At home, people still bring you their quarrels. They say that you listen for too long, and they say it fondly.',
  strict: 'At home, the scales in the market are honest, and people check them twice when you walk by.',
  even: 'At home, people still bring you their quarrels. Both sides leave a little unhappy, and nobody calls it unfair.',
} as const;
