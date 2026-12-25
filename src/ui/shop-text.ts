import type { LookId, LookKind } from '../application';

export const LOOK_KIND: Readonly<Record<LookKind, readonly [name: string, where: string]>> = {
  frame: ['Frames', 'For your picture at the top'], banner: ['Banners', 'For your throne room'], decor: ['Town', 'For the town where your people live'], flag: ['Flags', 'For all of your ships'],
};
/** Name, meaning and a few words. */
export const LOOK: Readonly<Record<LookId, readonly [name: string, gloss: string, about: string]>> = {
  frameKabibe: ['Kabibe', 'Seashell', 'Shells and small pearls. It took the whole beach and three patient aunts.'],
  frameSampaguita: ['Sampaguita', 'Jasmine', 'A garland that somehow never fades. The court has stopped asking why.'],
  frameAlon: ['Alon', 'Wave', 'Silver waves, and fish that look as if they moved a moment ago.'],
  frameAlab: ['Alab', 'Flame', 'Iron from the mountain, still warm in the cracks.'],
  frameAraw: ['Araw', 'Sun', 'Gold rays and pearls, for the ones who helped this kingdom grow.'],
  bannerDagat: ['Bandila ng Dagat', 'Sea banner', 'One sail on wide blue water. Every sailor who sees it stands a little straighter.'],
  bannerBulaklak: ['Bandila ng Bulaklak', 'Flower banner', 'White flowers on white cloth. Visitors lower their voices without knowing it.'],
  bannerBundok: ['Bandila ng Bundok', 'Mountain banner', 'The first sun of the morning, on the highest place that anyone can see.'],
  bannerAgila: ['Bandila ng Agila', 'Eagle banner', 'The great eagle of the forest, with its crest up. It has clearly heard something.'],
  decorHardin: ['Hardin', 'Garden', 'Flowers in the middle of the square. The children count them every day, to be sure.'],
  decorSulo: ['Mga Sulo', 'Torches', 'Two tall torches beside the great stairs. Nobody trips on the last step any more.'],
  decorBangka: ['Bangkang Bulaklak', 'Flower boat', 'It drifts on the river full of flowers and fruit. The fruit is not for guards.'],
  decorArko: ['Arko ng Pista', 'Festival arch', 'Bamboo, palm leaves and rice stalks over the main road. Everyone finds a reason to walk under it.'],
  flagTala: ['Bandilang Tala', 'Star flag', 'The star that never moves. Your sailors like to know that at least one thing agrees with them.'],
  flagPawikan: ['Bandilang Pawikan', 'Sea turtle flag', 'Slow, calm, and always home again in the end. Every mother at the harbor votes for this one.'],
  flagLimbas: ['Bandilang Limbas', 'Sea hawk flag', 'It sees the fish long before the fish sees anything at all.'],
  flagHabagat: ['Bandila ng Habagat', 'Monsoon flag', 'Only for crews that sailed when the great wind blew. It has two tails, because one was not enough.'],
  flagAraw: ['Bandila ng Araw', 'Sun flag', 'A golden sun on deep red cloth. You can see it from the next island.'],
};
