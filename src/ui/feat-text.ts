import type { FeatGroup, FeatId } from '../application';
import type { GameIcon } from './live/icons';

/** The six kinds of achievements: name, meaning, picture. */
export const FEAT_GROUP: Readonly<Record<FeatGroup, readonly [name: string, gloss: string, art: GameIcon]>> = {
  kaharian: ['Kaharian', 'Kingdom', 'house'], hukbo: ['Hukbo', 'Army', 'swords'], bayani: ['Bayani', 'Heroes', 'hero'],
  dagat: ['Dagat', 'Sea', 'boat'], ugnayan: ['Ugnayan', 'Neighbors', 'dangal'], lahi: ['Lahi', 'Family', 'flower'],
};
/** Name, what to do, and the button that leads there. */
export const FEAT: Readonly<Record<FeatId, readonly [name: string, how: string, act: string]>> = {
  kl5: ['A town on every map', 'Reach Kingdom Level 5', 'building:bahayHari'], kl10: ['The great house', 'Reach Kingdom Level 10', 'building:bahayHari'],
  allBuilt: ['No empty ground', 'Have all 10 buildings', 'tab:kingdom'], levels60: ['Strong posts, wide roofs', 'Reach 60 building levels in all', 'tab:kingdom'],
  judge25: ['A fair ear', 'Judge 25 petitions', 'judge'], judge100: ['The word people trust', 'Judge 100 petitions', 'judge'],
  stages10: ['Beyond the home shore', 'Win 10 campaign stages', 'tab:campaign'], stages30: ['To the burning mountain', 'Win 30 campaign stages', 'tab:campaign'],
  wins50: ['Steady shields', 'Win 50 battles', 'tab:campaign'], wins250: ['Songs of the warriors', 'Win 250 battles', 'tab:campaign'],
  stars75: ['A sky of stars', 'Earn 75 campaign stars', 'tab:campaign'], floor25: ['Eyes above the clouds', 'Win floor 25 of the watchtower', 'tower'],
  heroes10: ['Ten at the table', 'Have 10 heroes', 'summons'], heroes20: ['A hall of names', 'Have 20 heroes', 'summons'],
  hero30: ['Tested by many seasons', 'Bring a hero to level 30', 'tab:heroes'], star4: ['Bright as the morning star', 'Bring a hero to 4 stars', 'tab:heroes'],
  weapon5: ['Known by its blade', 'Bring a special weapon to level 5', 'tab:heroes'], gear10: ['The master’s best work', 'Improve equipment to +10', 'smithy'],
  voyages5: ['Salt on the wind', 'Complete 5 voyages', 'sea'], voyages25: ['Friend of both winds', 'Complete 25 voyages', 'sea'],
  ships3: ['Three sails', 'Have 3 ships', 'sea'], isles3: ['No blank places', 'Explore 3 whole islands', 'isles'],
  ally1: ['A promise kept', 'Make a pact with one people', 'neighbors'], ally3: ['Many shores, one table', 'Make pacts with 3 peoples', 'neighbors'],
  friends5: ['Known at every door', 'Make 5 friends in the town', 'people'], requests20: ['The neighbor who comes', 'Answer 20 requests of other peoples', 'neighbors'],
  wed1: ['Two hearts, one house', 'Welcome a consort to your family', 'tab:consorts'], heir1: ['Small feet in the hall', 'Welcome your first heir', 'tab:consorts'],
  heirTitle1: ['A name of their own', 'See an heir earn a first title', 'tab:consorts'], heirTitle3: ['Worthy of the stories', 'See an heir earn a third title', 'tab:consorts'],
};
